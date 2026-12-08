using System;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;

namespace Oujou.Comparison
{
    [Serializable]
    public sealed class SpellSpec
    {
        public float radius, damage, delay, structureFactor = 1, stun, push, duration, dps, buildingDps;
        public float haste, buffDuration, ward, shield, heal, interval;
        public int pulses;
        public bool hasteAttack;
    }

    [Serializable]
    public sealed class DeckCard
    {
        public string key, name, rarity, type, desc, lord, role;
        public int cost;
        public FighterSpec fighter;
        public SpellSpec spell;
        public bool Dedicated => !string.IsNullOrEmpty(lord);
        public int Tier => rarity == "LE" ? 3 : rarity == "GR" ? 2 : rarity == "SR" ? 1 : 0;
    }

    [Serializable]
    public sealed class LordCard
    {
        public string key, name, ability, card, desc;
        public int cost;
        public SpellSpec spell;
    }

    [Serializable]
    public sealed class SpellFilm
    {
        public string key;
        public int tile, cols, count;
        public float view, anchorY, duration;
        public bool loop;
    }

    [Serializable]
    public sealed class DeckLibrary
    {
        public DeckCard[] cards;
        public LordCard[] lords;
        public SpellFilm[] effects;
        public static DeckLibrary Load()
        {
            var library = JsonUtility.FromJson<DeckLibrary>(
                Resources.Load<TextAsset>("Comparison/Deck/catalog").text);
            foreach (var card in library.cards)
            {
                // JsonUtility can create an empty inline object for a missing field.
                if (card.type == "spell") card.fighter = null;
                else card.spell = null;
            }
            return library;
        }
        public DeckCard Card(string key) => Array.Find(cards, c => c.key == key);
        public LordCard Lord(string key) => Array.Find(lords, c => c.key == key);
    }

    [Serializable]
    public sealed class OwnedCard
    {
        public string key;
        public int level, souls;
    }

    [Serializable]
    public sealed class DeckSet
    {
        public string lord;
        public string[] cards;
    }

    [Serializable]
    sealed class ProfileSave
    {
        public int deck, pity;
        public List<OwnedCard> owned = new List<OwnedCard>();
        public DeckSet[] decks;
    }

    public sealed class DrawResult
    {
        public DeckCard card;
        public bool unlocked, promoted;
        public int souls;
    }

    public sealed class CardProfile
    {
        public const int DeckSize = 7;
        public const int MaxLevel = 10;
        readonly string saveKey;
        readonly DeckLibrary library;
        readonly ProfileSave state;
        readonly Dictionary<string, OwnedCard> ownership = new Dictionary<string, OwnedCard>();
        static readonly string[] Starter = { "knight", "archer", "goblin", "golem", "fireball", "dragon", "ironwall" };
        static readonly int[] StartingLevel = { 3, 3, 4, 5 };
        static readonly int[] DuplicateSouls = { 30, 60, 200, 500 };

        public CardProfile(DeckLibrary library, string saveKey = "oujou.unity.collection.v1")
        {
            this.library = library;
            this.saveKey = saveKey;
            try { state = JsonUtility.FromJson<ProfileSave>(PlayerPrefs.GetString(saveKey, "")); }
            catch (ArgumentException) { }
            state ??= new ProfileSave();
            state.owned ??= new List<OwnedCard>();
            foreach (var copy in state.owned)
            {
                var card = copy == null ? null : library.Card(copy.key);
                if (card == null || card.Dedicated) continue;
                copy.level = Mathf.Clamp(copy.level, StartingLevel[card.Tier], MaxLevel);
                copy.souls = Mathf.Max(0, copy.souls);
                ownership[copy.key] = copy;
            }
            foreach (string key in Starter)
            {
                if (Owns(key)) continue;
                var card = library.Card(key);
                ownership[key] = new OwnedCard { key = key, level = StartingLevel[card.Tier] };
            }
            state.owned = ownership.Values.ToList();
            state.pity = Mathf.Clamp(state.pity, 0, 49);
            if (state.decks == null || state.decks.Length != 3) state.decks = new DeckSet[3];
            for (int i = 0; i < state.decks.Length; i++)
            {
                var saved = state.decks[i] ?? new DeckSet();
                if (library.Lord(saved.lord) == null) saved.lord = library.lords[i].key;
                saved.cards = (saved.cards ?? Array.Empty<string>()).Where(Owns).Concat(Starter)
                    .Distinct().Take(DeckSize).ToArray();
                state.decks[i] = saved;
            }
            state.deck = Mathf.Clamp(state.deck, 0, state.decks.Length - 1);
        }

        public int DeckIndex => state.deck;
        public int Pity => state.pity;
        public DeckSet Active => state.decks[state.deck];
        public LordCard ActiveLord => library.Lord(Active.lord);
        public bool Owns(string key) => key != null && ownership.ContainsKey(key);
        public OwnedCard Owned(string key) => key != null && ownership.TryGetValue(key, out var copy) ? copy : null;
        public int Level(DeckCard card) => Owned(card.key)?.level ?? StartingLevel[card.Tier];
        public static float Scale(int level) => 1 + .08f * (level - 5);
        public int Needed(DeckCard card) => DuplicateSouls[card.Tier] * (Level(card) - StartingLevel[card.Tier] + 1) / 2;

        public DeckCard[] BattleCards()
        {
            var standard = Active.cards.Select(library.Card);
            return standard.Append(library.Card(ActiveLord.card)).ToArray();
        }

        public void SetDeck(int index)
        {
            if (index < 0 || index >= state.decks.Length) return;
            state.deck = index;
            Save();
        }

        public void SetLord(string key)
        {
            if (library.Lord(key) == null) return;
            Active.lord = key;
            Save();
        }

        public bool Replace(int index, string key)
        {
            if (index < 0 || index >= DeckSize || !Owns(key) || Array.IndexOf(Active.cards, key) >= 0) return false;
            Active.cards[index] = key;
            Save();
            return true;
        }

        public bool Swap(int first, int second)
        {
            if (first < 0 || first >= DeckSize || second < 0 || second >= DeckSize || first == second) return false;
            var cards = Active.cards;
            (cards[first], cards[second]) = (cards[second], cards[first]);
            Save();
            return true;
        }

        public bool Upgrade(DeckCard card)
        {
            var owned = Owned(card.key);
            int cost = Needed(card);
            if (owned == null || owned.level >= MaxLevel || owned.souls < cost) return false;
            owned.souls -= cost;
            owned.level++;
            Save();
            return true;
        }

        public DrawResult[] Draw(int count, int gate)
        {
            if (count != 1 && count != 10) throw new ArgumentOutOfRangeException(nameof(count));
            var result = new DrawResult[count];
            for (int i = 0; i < result.Length; i++)
            {
                float roll = UnityEngine.Random.value;
                int tier = state.pity == 49 || roll < .12f ? 3 : roll < .32f ? 2 : roll < .62f ? 1 : 0;
                state.pity = tier == 3 ? 0 : state.pity + 1;
                var pool = library.cards.Where(c => !c.Dedicated && c.Tier == tier).ToArray();
                var focus = pool.Where(c => Gate(c) == gate).ToArray();
                if (focus.Length > 0 && UnityEngine.Random.value < .60f) pool = focus;
                var card = pool[UnityEngine.Random.Range(0, pool.Length)];
                var copy = Owned(card.key);
                var draw = new DrawResult
                {
                    card = card,
                    unlocked = copy == null,
                    promoted = UnityEngine.Random.value < (tier == 3 ? .60f : tier == 2 ? .38f : tier == 1 ? .15f : 0)
                };
                if (copy == null)
                {
                    copy = new OwnedCard { key = card.key, level = StartingLevel[card.Tier] };
                    state.owned.Add(copy);
                    ownership.Add(card.key, copy);
                }
                else
                {
                    draw.souls = DuplicateSouls[card.Tier];
                    copy.souls = Math.Min(int.MaxValue - draw.souls, copy.souls) + draw.souls;
                }
                result[i] = draw;
            }
            Save();
            return result;
        }

        static int Gate(DeckCard card) => card.key switch
        {
            "knight" or "archer" or "ironwall" or "golem" => 0,
            "bigthunder" or "poison" or "gust" or "healarrow" or "judgement" or "ward" => 1,
            _ => 2
        };

        void Save()
        {
            PlayerPrefs.SetString(saveKey, JsonUtility.ToJson(state));
            PlayerPrefs.Save();
        }
    }
}
