using System;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using UnityEngine.UI;
using static Oujou.Comparison.MenuWidgets;

namespace Oujou.Comparison
{
    public sealed partial class ProgressionMenu : MonoBehaviour
    {
        public enum Page { Home, Deck, Gacha, Growth }
        readonly Dictionary<string, Texture2D> textures = new Dictionary<string, Texture2D>();
        GameShell shell;
        CardProfile profile;
        DeckLibrary library;
        Font font, titleFont;
        RectTransform container, page, dialog;
        ScrollRect listScroll;
        int slot, sort, gate;
        bool ownedOnly;
        Page current;
        public bool Visible => gameObject.activeSelf;
        public Button PlayButton { get; private set; }

        public static ProgressionMenu OpenOn(GameShell owner, RectTransform root, DeckLibrary cards,
            CardProfile save, Font textFont, Font displayFont)
        {
            var panel = Box(root, "ロビーとカード管理", 0, 0, 1, 1, Ink);
            var menu = panel.gameObject.AddComponent<ProgressionMenu>();
            menu.container = panel.rectTransform;
            menu.shell = owner;
            menu.profile = save;
            menu.library = cards;
            menu.font = textFont;
            menu.titleFont = displayFont ? displayFont : textFont;
            menu.gameObject.SetActive(false);
            return menu;
        }

        public Texture2D Portrait(DeckCard card) => LoadArt("Cards/" + card.key);

        Texture2D LoadArt(string path)
        {
            if (!textures.TryGetValue(path, out var image))
            {
                image = Resources.Load<Texture2D>("Comparison/Deck/" + path);
                textures[path] = image;
            }
            return image;
        }

        public void Hide()
        {
            StopAllCoroutines();
            summon = null;
            gameObject.SetActive(false);
        }

        public void Show(Page mode)
        {
            StopAllCoroutines();
            summon = null;
            current = mode;
            gameObject.SetActive(true);
            BuildPage();
        }

        void BuildPage(float scroll = 1)
        {
            Clear(container);
            dialog = null;
            listScroll = null;
            page = Rect(container, "画面", 0, 0, 1, 1);
            string header = current switch { Page.Deck => "デッキ編成", Page.Gacha => "ガチャ", Page.Growth => "カード育成", _ => "王城決戦" };
            Label(current == Page.Home ? titleFont : font, page, header, .053f, .917f, .59f, .983f,
                current == Page.Home ? 30 : 26, Ivory, TextAnchor.MiddleLeft, true);
            Label(font, page, "ゴールド 無制限", .606f, .927f, .947f, .973f, 15, Gold, TextAnchor.MiddleRight);
            Box(page, "ヘッダー区切り", .048f, .912f, .952f, .914f, Line);

            switch (current)
            {
                case Page.Home: BuildHome(); break;
                case Page.Deck: BuildDeck(scroll); break;
                case Page.Gacha: BuildGacha(); break;
                case Page.Growth: BuildGrowth(scroll); break;
            }

            var nav = Box(container, "固定ナビゲーション", 0, 0, 1, .09f, Slab).rectTransform;
            string[] labels = { "ホーム", "デッキ", "ガチャ", "育成" };
            for (int i = 0; i < labels.Length; i++)
            {
                Page destination = (Page)i;
                float x = .014f + i * .243f;
                bool selected = current == destination;
                Action(font, nav, labels[i], x, .074f, x + .238f, .925f, selected ? Gold : Slab,
                    selected ? Ink : Ivory, 16, () => Show(destination));
            }
        }

        void BuildHome()
        {
            var hero = Box(page, "王城の外観", .047f, .487f, .953f, .893f, Gold).rectTransform;
            var view = Art(hero, "王城", 0, 0, 1, 1, LoadArt("citadel"));
            Inset(view.rectTransform, 1.4f);
            Art(hero, "明暗", 0, 0, 1, 1, Resources.Load<Texture2D>("Comparison/Shell/shade"), false);
            Label(titleFont, hero, "AI対戦", .048f, .214f, .81f, .449f, 37, Ivory, TextAnchor.MiddleLeft, true);
            Label(font, hero, "敵の本陣を落とす", .056f, .088f, .87f, .233f, 16, Ivory, TextAnchor.MiddleLeft);
            var loadout = Box(page, "出撃デッキ", .047f, .244f, .953f, .454f, Slab).rectTransform;
            Label(font, loadout, "デッキ " + (profile.DeckIndex + 1) + " ・ " + profile.ActiveLord.name,
                .045f, .56f, .955f, .943f, 19, Ivory, TextAnchor.MiddleLeft, true);
            var cards = profile.BattleCards();
            for (int i = 0; i < cards.Length; i++)
            {
                float x = .046f + i * .114f;
                var frame = Box(loadout, cards[i].name, x, .12f, x + .105f, .568f, Tier(cards[i].rarity)).rectTransform;
                Inset(Art(frame, cards[i].name, 0, 0, 1, 1, Portrait(cards[i])).rectTransform, 1.2f);
            }
            PlayButton = Action(font, page, "AIと対戦する", .047f, .121f, .953f, .211f, Gold, Ink, 23, shell.OpenBattle);
        }

        void BuildDeck(float scroll)
        {
            for (int i = 0; i < 3; i++)
            {
                int index = i;
                float x = .048f + i * .303f;
                Action(font, page, "デッキ " + (i + 1), x, .844f, x + .294f, .901f, profile.DeckIndex == i ? Gold : Slab,
                    profile.DeckIndex == i ? Ink : Ivory, 15, () => { profile.SetDeck(index); slot = 0; BuildPage(); });
            }
            var fixedDeck = Box(page, "固定の編成欄", .047f, .592f, .953f, .840f, Slab).rectTransform;
            var lord = profile.ActiveLord;
            var left = Button(fixedDeck, lord.name, .025f, .068f, .224f, .941f, Gold);
            var leftFace = Box(left.transform, "ロードの情報", 0, 0, 1, 1, Ink);
            Inset(leftFace.rectTransform, 2);
            Art(leftFace.transform, lord.name, 0, .275f, 1, 1, Portrait(library.Card(lord.card)));
            Label(font, leftFace.transform, lord.name, .042f, .09f, .958f, .279f, 14, Ivory, bold: true);
            Label(font, leftFace.transform, "ロード変更", .03f, .012f, .97f, .111f, 11, Gold);
            left.onClick.AddListener(LordDialog);

            var cards = profile.BattleCards();
            for (int i = 0; i < cards.Length; i++)
            {
                int index = i;
                int col = i % 4;
                bool upper = i < 4;
                float x = .243f + col * .184f, y = upper ? .514f : .068f;
                var tile = CardTile.Create(font, fixedDeck, cards[i].name, x, y, x + .176f, y + .420f);
                tile.Set(cards[i], Portrait(cards[i]), profile.Level(cards[i]), i == 7 ? "専用" : cards[i].role);
                if (i == slot) tile.button.image.color = Mint;
                tile.button.onClick.AddListener(() =>
                {
                    if (index == CardProfile.DeckSize) Detail(cards[index], false, false);
                    else
                    {
                        slot = index;
                        BuildPage(ScrollValue());
                    }
                });
            }

            Label(font, page, $"枠 {slot + 1} を選択中   ・   平均マナ {cards.Average(card => card.cost):0.0}",
                .05f, .559f, .95f, .592f, 13, Mint, TextAnchor.MiddleLeft, true);
            Label(font, page, "カード一覧", .048f, .505f, .304f, .558f, 17, Ivory, TextAnchor.MiddleLeft, true);
            Action(font, page, ownedOnly ? "所持のみ" : "全カード", .315f, .505f, .535f, .558f,
                ownedOnly ? Gold : Slab, ownedOnly ? Ink : Ivory, 14,
                () => { ownedOnly = !ownedOnly; BuildPage(); });
            string sortName = sort switch { 1 => "マナ順", 2 => "レア度順", 3 => "レベル順", _ => "編成中を優先" };
            Action(font, page, sortName, .55f, .505f, .952f, .558f, Slab, Ivory, 14,
                () => { sort = (sort + 1) % 4; BuildPage(); });

            var eligible = library.cards.Where(c => !c.Dedicated && (!ownedOnly || profile.Owns(c.key)));
            eligible = sort switch
            {
                1 => eligible.OrderBy(c => c.cost),
                2 => eligible.OrderByDescending(c => c.Tier),
                3 => eligible.OrderByDescending(c => profile.Owns(c.key) ? profile.Level(c) : 0),
                _ => eligible.OrderByDescending(c => Array.IndexOf(profile.Active.cards, c.key) >= 0)
                    .ThenByDescending(c => profile.Owns(c.key))
            };
            BuildGallery(eligible.ToArray(), .103f, .489f, scroll, false);
        }

        void BuildGrowth(float scroll)
        {
            Label(font, page, "重複で得たソウルを使って強化", .05f, .842f, .95f, .90f, 16, Muted, TextAnchor.MiddleLeft);
            var eligible = library.cards.Where(c => !c.Dedicated && profile.Owns(c.key))
                .OrderByDescending(c => profile.Level(c)).ToArray();
            BuildGallery(eligible, .103f, .824f, scroll, true);
        }

        void BuildGallery(DeckCard[] cards, float bottom, float top, float scroll, bool growth)
        {
            var view = Box(page, "スクロールするカード一覧", .047f, bottom, .953f, top, Ink);
            view.raycastTarget = true;
            view.gameObject.AddComponent<RectMask2D>();
            var content = Rect(view.transform, "カード4列", 0, 1, 1, 1);
            content.pivot = new Vector2(.5f, 1);
            int rows = (cards.Length + 3) / 4;
            content.sizeDelta = new Vector2(0, rows * 121);
            listScroll = view.gameObject.AddComponent<ScrollRect>();
            listScroll.viewport = view.rectTransform;
            listScroll.content = content;
            listScroll.horizontal = false;
            listScroll.movementType = ScrollRect.MovementType.Clamped;
            listScroll.scrollSensitivity = 22;

            for (int i = 0; i < cards.Length; i++)
            {
                var card = cards[i];
                int col = i % 4, row = i / 4;
                float x = col / 4f + .005f;
                float y = 1 - (row + 1) / (float)rows;
                bool owned = profile.Owns(card.key);
                bool inDeck = Array.IndexOf(profile.Active.cards, card.key) >= 0;
                var tile = CardTile.Create(font, content, card.name, x, y + .020f / rows, x + .238f, y + .946f / rows);
                string caption = growth ? (profile.Owned(card.key).souls + " ソウル") : card.role;
                tile.Set(card, Portrait(card), owned ? profile.Level(card) : 0, caption);
                if (!growth && (inDeck || !owned))
                {
                    var status = Box(tile.art.transform, "所持と編成の状態", 0, 0, 1, .193f,
                        inDeck ? new Color32(17, 56, 62, 231) : new Color32(9, 16, 29, 227));
                    var tag = Label(font, status.transform, inDeck ? "編成中" : "未所持", 0, 0, 1, 1, 10,
                        inDeck ? Mint : Muted);
                    tag.verticalOverflow = VerticalWrapMode.Overflow;
                }
                if (inDeck && !growth) tile.button.image.color = Mint;
                if (!owned) tile.art.color = new Color(.46f, .46f, .55f);
                tile.button.onClick.AddListener(() => Detail(card, !growth, growth));
            }
            Canvas.ForceUpdateCanvases();
            listScroll.verticalNormalizedPosition = Mathf.Clamp01(scroll);
        }

        float ScrollValue() => listScroll == null ? 1 : Mathf.Clamp01(listScroll.verticalNormalizedPosition);

        RectTransform Dialog(string name)
        {
            if (dialog) { dialog.gameObject.SetActive(false); Destroy(dialog.gameObject); }
            var scrim = Box(container, name, 0, 0, 1, 1, new Color(0, 0, 0, .73f));
            scrim.raycastTarget = true;
            dialog = scrim.rectTransform;
            var frame = Box(dialog, "詳細パネル", .043f, .150f, .957f, .833f, Gold).rectTransform;
            var body = Box(frame, name, 0, 0, 1, 1, Slab);
            Inset(body.rectTransform, 1.6f);
            Action(font, body.transform, "閉じる", .70f, .881f, .949f, .968f, Ink, Ivory, 15, CloseDialog);
            return body.rectTransform;
        }

        void CloseDialog()
        {
            if (!dialog) return;
            dialog.gameObject.SetActive(false);
            Destroy(dialog.gameObject);
            dialog = null;
        }

        void LordDialog()
        {
            var choices = Dialog("ロード選択");
            Label(font, choices, "ロード選択", .055f, .879f, .681f, .98f, 23, Ivory, TextAnchor.MiddleLeft, true);
            for (int i = 0; i < library.lords.Length; i++)
            {
                var lord = library.lords[i];
                var portrait = library.Card(lord.card);
                float y = .06f + (3 - i) * .194f;
                bool selected = lord.key == profile.Active.lord;
                var button = Button(choices, lord.name, .05f, y, .95f, y + .171f, selected ? new Color32(38, 72, 78, 255) : Ink);
                Art(button.transform, lord.name, .02f, .094f, .224f, .906f, Portrait(portrait));
                Label(font, button.transform, lord.name + (selected ? "  編成中" : ""), .264f, .52f, .967f, .946f,
                    16, selected ? Mint : Ivory, TextAnchor.MiddleLeft, true);
                Label(font, button.transform, lord.desc, .264f, .095f, .966f, .524f, 14, Muted, TextAnchor.MiddleLeft);
                button.onClick.AddListener(() => { profile.SetLord(lord.key); BuildPage(ScrollValue()); });
            }
        }

        void Detail(DeckCard card, bool replacing, bool growth)
        {
            bool owned = profile.Owns(card.key) || card.Dedicated;
            var frame = Dialog(card.name);
            Label(font, frame, card.name, .052f, .876f, .689f, .978f, 23, Ivory, TextAnchor.MiddleLeft, true);
            Art(frame, "カードイラスト", .052f, .463f, .477f, .853f, Portrait(card));
            Label(font, frame, $"マナ {card.cost}   {card.rarity}", .515f, .754f, .954f, .845f,
                19, Tier(card.rarity), TextAnchor.MiddleLeft, true);
            int level = profile.Level(card);
            float scale = CardProfile.Scale(level);
            string stats = owned ? $"Lv{level}   {card.role}" : $"未所持   {card.role}";
            if (card.fighter != null)
                stats += $"\nHP {card.fighter.hp * scale:0}\n攻撃 {card.fighter.damage * scale:0}\nDPS {card.fighter.damage * scale / card.fighter.cooldown:0}";
            else if (card.spell.damage > 0) stats += $"\nダメージ {card.spell.damage * scale:0}";
            else if (card.spell.dps > 0) stats += $"\n毎秒 {card.spell.dps * scale:0} ダメージ";
            Label(font, frame, stats, .515f, .459f, .954f, .764f, 15, Ivory, TextAnchor.MiddleLeft);

            Label(font, frame, card.desc, .052f, .261f, .948f, .425f, 16, Ivory, TextAnchor.MiddleLeft);
            if (replacing)
            {
                bool equipped = Array.IndexOf(profile.Active.cards, card.key) >= 0;
                string label = equipped ? "編成中" : owned ? "枠 " + (slot + 1) + " と入れ替える" : "未所持";
                var action = Action(font, frame, label, .053f, .062f, .947f, .199f, owned && !equipped ? Gold : Ink, owned && !equipped ? Ink : Muted, 18,
                    () => { if (profile.Replace(slot, card.key)) BuildPage(ScrollValue()); });
                action.interactable = owned && !equipped;
            }
            if (growth)
            {
                int souls = profile.Owned(card.key).souls, need = profile.Needed(card);
                bool ready = souls >= need && level < CardProfile.MaxLevel;
                Label(font, frame, level < CardProfile.MaxLevel ? $"ソウル {souls} / {need}" : "最大レベル",
                    .052f, .18f, .947f, .257f, 16, Muted, TextAnchor.MiddleLeft);
                var action = Action(font, frame, "強化する", .053f, .062f, .947f, .179f, ready ? Gold : Ink, ready ? Ink : Muted, 18,
                    () => { if (profile.Upgrade(card)) { BuildPage(ScrollValue()); Detail(card, false, true); } });
                action.interactable = ready;
            }
        }
    }
}
