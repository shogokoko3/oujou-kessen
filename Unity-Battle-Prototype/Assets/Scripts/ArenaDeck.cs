using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;

namespace Oujou.Comparison
{
    public sealed partial class Arena
    {
        public const int HandSize = 4;

        public sealed class Cast
        {
            public string Key;
            public SpellSpec Spell;
            public Vector2 Position;
            public float StartedAt, ResolveAt, Scale, Until, NextPulse;
            public int Pulses;
            public bool Activated;
            public Actor HealTarget;
        }

        public sealed class Impact
        {
            public string Kind;
            public Vector2 Origin, Point, Heading;
            public float At;
        }

        readonly List<Impact> impacts = new List<Impact>();
        public IReadOnlyList<Impact> Impacts => impacts;

        void RecordImpact(string kind, Vector2 origin, Actor target, Vector2 direction)
        {
            if (kind == "rider") direction = Unit(target.Position - origin, direction);
            impacts.Add(new Impact
            {
                Kind = kind, Origin = origin, Point = target.Position - direction * target.Radius * .38f,
                Heading = direction, At = Elapsed
            });
        }

        DeckCard[] playerDeck;
        FighterSpec[] playerFighters;
        float[] levels;
        LordCard lord;
        readonly Queue<int> nextCards = new Queue<int>();
        readonly int[] hand = new int[HandSize];
        readonly List<Cast> casts = new List<Cast>();
        float lordReadyAt;
        public IReadOnlyList<Cast> Casts => casts;
        public float Mana { get; private set; }
        public bool IsOvertime => Elapsed >= 180;
        public int TimeRemaining => (int)Math.Ceiling(Math.Max(0, (IsOvertime ? 240 : 180) - Elapsed));
        public float LordRemaining => Math.Max(0, lordReadyAt - Elapsed);
        public DeckCard InHand(int slot) => playerDeck[hand[slot]];
        public DeckCard NextCard => playerDeck[nextCards.Peek()];

        public Arena(FighterSpec[] opponents, DeckCard[] cards, Func<DeckCard, int> level, LordCard leader) : this(opponents)
        {
            if (cards == null || cards.Length != CardProfile.DeckSize + 1)
                throw new ArgumentException("A native match requires seven cards and the Lord's exclusive card.", nameof(cards));
            playerDeck = cards;
            lord = leader;
            playerFighters = cards.Select(card => card.fighter?.AtLevel(level(card))).ToArray();
            levels = cards.Select(card => CardProfile.Scale(level(card))).ToArray();
            for (int i = 0; i < HandSize; i++) hand[i] = i;
            for (int i = HandSize; i < cards.Length; i++) nextCards.Enqueue(i);
            AutoAllies = false;
            Mana = 5;
        }

        public bool CanPlay(int slot, Vector2 p)
        {
            if (playerDeck == null || Winner >= 0 || slot < 0 || slot > HandSize ||
                p.X < 0 || p.X > Width || p.Y < 0 || p.Y > Height) return false;
            if (slot == HandSize) return LordRemaining <= 0 && Mana >= lord.cost;
            var card = InHand(slot);
            if (Mana < card.cost) return false;
            return card.spell != null || p.Y >= Mid + RiverInset && p.Y <= Height - EndInset &&
                p.X >= PlacementInset && p.X <= Width - PlacementInset;
        }

        public bool Play(int slot, Vector2 p)
        {
            if (!CanPlay(slot, p)) return false;
            if (slot == HandSize)
            {
                Mana -= lord.cost;
                lordReadyAt = Elapsed + 30;
                AddCast(lord.key, lord.spell, p, 1);
            }
            else
            {
                int index = hand[slot];
                var card = playerDeck[index];
                Mana -= card.cost;
                if (card.spell != null) AddCast(card.key, card.spell, p, levels[index]);
                else Spawn(playerFighters[index], 0, -1, p);
                hand[slot] = nextCards.Dequeue();
                nextCards.Enqueue(index);
            }
            return true;
        }

        void AddCast(string key, SpellSpec spell, Vector2 position, float scale)
        {
            float resolve = Elapsed + spell.delay;
            var cast = new Cast
            {
                Key = key, Spell = spell, Position = position, Scale = scale, StartedAt = Elapsed,
                ResolveAt = resolve, NextPulse = resolve,
                Until = resolve + Math.Max(1.7f, Math.Max(spell.duration, (spell.pulses - 1) * spell.interval + 1.6f)),
            };
            casts.Add(cast);
        }

        void TickPlayerDeck()
        {
            Mana = Math.Min(10, Mana + Step * (Elapsed >= 120 ? 2 : 1) / 2.8f);
            for (int i = casts.Count - 1; i >= 0; i--)
            {
                var cast = casts[i];
                if (Elapsed >= cast.Until) { casts.RemoveAt(i); continue; }
                if (Elapsed < cast.ResolveAt) continue;
                var spell = cast.Spell;
                if (!cast.Activated)
                {
                    cast.Activated = true;
                    ApplyCast(cast);
                }
                if (spell.dps > 0 && Elapsed < cast.ResolveAt + spell.duration)
                    foreach (var actor in actors)
                    {
                        if (!Within(actor, cast) || actor.Team == 0 || actor.Submerged || IsProtected(actor)) continue;
                        float rate = actor.Building && spell.buildingDps > 0 ? spell.buildingDps : spell.dps;
                        Hit(actor, rate * cast.Scale * Step, Vector2.Zero, false);
                    }
                if (cast.Pulses < spell.pulses)
                {
                    if (Elapsed >= cast.NextPulse - .19f)
                        cast.HealTarget = actors.Where(a => a.Team == 0 && !a.Building && Within(a, cast) && a.HP < a.MaxHP)
                            .OrderBy(a => a.HP / a.MaxHP).FirstOrDefault();
                    if (Elapsed >= cast.NextPulse)
                    {
                        cast.Pulses++;
                        cast.NextPulse += spell.interval;
                        var ally = cast.HealTarget;
                        if (ally != null && Within(ally, cast))
                        {
                            ally.HP = Math.Min(ally.MaxHP, ally.HP + spell.heal * cast.Scale);
                            RecordImpact("heal", cast.Position, ally, Vector2.Zero);
                        }
                        cast.HealTarget = null;
                    }
                }
            }
        }

        void ApplyCast(Cast cast)
        {
            var spell = cast.Spell;
            bool hitsWater = cast.Key == "thunder" || cast.Key == "bigthunder" || cast.Key == "judgement" || cast.Key == "frost";
            foreach (var actor in actors)
            {
                if (!Within(actor, cast)) continue;
                if (actor.Team == 0)
                {
                    if (spell.haste > 0)
                    {
                        actor.Haste = spell.haste * cast.Scale;
                        actor.HasteAttack = spell.hasteAttack;
                        actor.HasteUntil = Elapsed + spell.buffDuration;
                    }
                    if (spell.ward > 0) { actor.Ward = Math.Min(.88f, spell.ward * cast.Scale); actor.WardUntil = Elapsed + spell.buffDuration; }
                    if (spell.shield > 0) actor.Shield = Math.Max(actor.Shield, actor.MaxHP * spell.shield * cast.Scale);
                    continue;
                }
                if (actor.Submerged && !hitsWater || cast.Key == "flamepillar" && !actor.Fort && actor.Spec.air) continue;
                Vector2 direction = Unit(actor.Position - cast.Position, -Vector2.UnitY);
                if (spell.damage > 0 && !IsProtected(actor))
                {
                    float factor = actor.Building && spell.structureFactor > 0 ? spell.structureFactor : 1;
                    Hit(actor, spell.damage * cast.Scale * factor, direction);
                }
                if (spell.stun > 0 && (cast.Key != "tide" || !actor.Building) && Elapsed + spell.stun >= actor.StunnedUntil)
                {
                    actor.StunnedUntil = Elapsed + spell.stun;
                    actor.StunKind = cast.Key;
                }
                if (spell.push > 0 && !actor.Building)
                {
                    actor.Knockback = direction * spell.push * 5;
                    actor.KnockbackKind = cast.Key;
                }
            }
        }

        static bool Within(Actor actor, Cast cast) => actor.Alive &&
            Vector2.DistanceSquared(actor.Position, cast.Position) <= cast.Spell.radius * cast.Spell.radius;

        bool IsProtected(Actor actor) => actor.Core && actors.Any(a => a.Alive && a.Fort && !a.Core && a.Team == actor.Team);
        float MovementSpeed(Actor actor) => actor.HasteUntil > Elapsed ? 1 + actor.Haste : 1;
        float AttackSpeed(Actor actor) => actor.HasteAttack ? MovementSpeed(actor) : 1;

        void ApplyKnockback(Actor actor)
        {
            if (actor.Knockback.LengthSquared() < 1) return;
            var moved = actor.Position + actor.Knockback * Step;
            actor.Position = new Vector2(Math.Clamp(moved.X, 15, Width - 15), Math.Clamp(moved.Y, 15, Height - 15));
            actor.Knockback *= .92f;
        }

        void HitAttack(Actor target, float damage, Vector2 direction, float splash, bool hitsAir)
        {
            Hit(target, damage, direction);
            if (splash <= 0) return;
            foreach (var other in actors)
            {
                if (other == target || !other.Alive || other.Team != target.Team || other.Submerged || IsProtected(other)) continue;
                if (!hitsAir && !other.Fort && other.Spec.air) continue;
                if (Vector2.DistanceSquared(other.Position, target.Position) <= splash * splash) Hit(other, damage, direction);
            }
        }

        void CheckTimeLimit()
        {
            if (Elapsed < 180) return;
            float ours = TeamScore(0), theirs = TeamScore(1);
            if (Math.Abs(ours - theirs) < .0001f)
            {
                if (Elapsed >= 240) Winner = 2;
                return;
            }
            Winner = ours > theirs ? 0 : 1;
        }

        float TeamScore(int team) => actors.Where(a => a.Team == team && a.Fort)
            .Sum(a => (a.Alive && !a.Core ? 1 : 0) + .01f * a.HP / a.MaxHP);
    }
}
