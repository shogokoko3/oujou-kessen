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
        int slot, sort, gate, typeFilter;
        bool ownedOnly, upgradeableOnly;
        string growthFocus;
        string deckNotice;
        string growthNotice;
        Page current;
        static readonly string[] SortOptions = { "編成中を優先", "マナが少ない順", "レア度が高い順", "レベルが高い順" };
        static readonly string[] SortLabels = { "編成順", "マナ順", "レア度順", "レベル順" };
        static readonly string[] CardTypes = { "", "unit", "spell", "building" };
        static readonly string[] TypeLabels = { "全種類", "使い魔", "スペル", "タワー" };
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

            BuildNavigation();
        }

        void BuildNavigation()
        {
            var nav = Box(container, "固定ナビゲーション", 0, 0, 1, .094f, Ink).rectTransform;
            Box(nav, "ナビゲーション上端", .018f, .96f, .982f, 1, Line);
            string[] labels = { "ホーム", "デッキ", "ガチャ", "育成" };
            string[] icons = { "home", "deck", "gacha", "growth" };
            for (int i = 0; i < labels.Length; i++)
            {
                Page destination = (Page)i;
                float x = .018f + i * .241f;
                bool selected = current == destination;
                var tab = Button(nav, labels[i], x, .055f, x + .237f, .943f, selected ? new Color32(50, 44, 42, 255) : Slab);
                if (selected) Box(tab.transform, "選択中", .14f, .937f, .86f, 1, Gold);
                var iconBox = Rect(tab.transform, "アイコン", .25f, .406f, .75f, .94f);
                var icon = Art(iconBox, labels[i], 0, 0, 1, 1, LoadArt("Navigation/" + icons[i]), false);
                var square = icon.gameObject.AddComponent<AspectRatioFitter>();
                square.aspectMode = AspectRatioFitter.AspectMode.FitInParent;
                square.aspectRatio = 1;
                icon.color = selected ? Gold : Muted;
                var label = Label(font, tab.transform, labels[i], .025f, .05f, .975f, .45f, 15, selected ? Gold : Ivory, bold: selected);
                label.verticalOverflow = VerticalWrapMode.Overflow;
                tab.onClick.AddListener(() => { if (current != destination) Show(destination); });
            }
        }

        void BuildHome()
        {
            var hero = Box(page, "王城の外観", .047f, .487f, .953f, .899f, Gold).rectTransform;
            var view = Art(hero, "王城", 0, 0, 1, 1, LoadArt("citadel"));
            Inset(view.rectTransform, 1.4f);
            Art(hero, "明暗", 0, 0, 1, 1, Resources.Load<Texture2D>("Comparison/Shell/shade"), false);
            Label(font, hero, "敵の本陣を落とす", .056f, .271f, .944f, .41f, 16, Ivory, TextAnchor.MiddleLeft);
            PlayButton = Action(font, hero, "AIと対戦する", .052f, .056f, .948f, .26f, Gold, Ink, 22, shell.OpenBattle);

            var loadout = Box(page, "出撃デッキ", .047f, .297f, .953f, .468f, Slab).rectTransform;
            Label(font, loadout, "デッキ " + (profile.DeckIndex + 1) + " ・ " + profile.ActiveLord.name,
                .044f, .561f, .75f, .98f, 17, Ivory, TextAnchor.MiddleLeft, true);
            var cards = profile.BattleCards();
            for (int i = 0; i < cards.Length; i++)
            {
                float x = .046f + i * .114f;
                var frame = Box(loadout, cards[i].name, x, .095f, x + .105f, .54f, Tier(cards[i].rarity)).rectTransform;
                Inset(Art(frame, cards[i].name, 0, 0, 1, 1, Portrait(cards[i])).rectTransform, 1.2f);
            }
            Action(font, loadout, "編成", .758f, .574f, .96f, .957f, Line, Ivory, 15, () => Show(Page.Deck));

            int ready = library.cards.Count(card => !card.Dedicated && profile.Owns(card.key) && ReadyToUpgrade(card));
            HomeShortcut("ガチャ", "無料で召喚", "Gates/royal", .047f, .491f, Page.Gacha);
            HomeShortcut("カード育成", ready > 0 ? $"強化可能 {ready} 枚" : "ソウルを確認", "Cards/ironwall", .509f, .953f, Page.Growth);
        }

        void HomeShortcut(string title, string status, string art, float left, float right, Page target)
        {
            var shortcut = Button(page, title, left, .114f, right, .278f, Line);
            var portrait = Art(shortcut.transform, title, 0, 0, 1, 1, LoadArt(art));
            Inset(portrait.rectTransform, 1.2f);
            Art(shortcut.transform, "陰影", 0, 0, 1, 1, Resources.Load<Texture2D>("Comparison/Shell/shade"), false);
            Box(shortcut.transform, "情報欄", .012f, .021f, .988f, .59f, new Color32(12, 22, 34, 195));
            Label(font, shortcut.transform, title, .066f, .308f, .943f, .615f, 18, Ivory, TextAnchor.MiddleLeft, true);
            Label(font, shortcut.transform, status, .066f, .075f, .943f, .32f, 14, Gold, TextAnchor.MiddleLeft);
            shortcut.onClick.AddListener(() => Show(target));
        }

        void BuildDeck(float scroll)
        {
            for (int i = 0; i < 3; i++)
            {
                int index = i;
                float x = .048f + i * .303f;
                Action(font, page, "デッキ " + (i + 1), x, .830f, x + .294f, .905f, profile.DeckIndex == i ? Gold : Slab,
                    profile.DeckIndex == i ? Ink : Ivory, 15, () => { profile.SetDeck(index); slot = 0; deckNotice = null; BuildPage(); });
            }
            var fixedDeck = Box(page, "固定の編成欄", .037f, .591f, .963f, .823f, Slab).rectTransform;
            var lord = profile.ActiveLord;
            var left = Button(fixedDeck, lord.name, .016f, .055f, .189f, .945f, Gold);
            var leftFace = Box(left.transform, "ロードの情報", 0, 0, 1, 1, Ink);
            Inset(leftFace.rectTransform, 2);
            Art(leftFace.transform, lord.name, 0, .275f, 1, 1, Portrait(library.Card(lord.card)));
            Label(font, leftFace.transform, lord.name, .042f, .09f, .958f, .279f, 14, Ivory, bold: true);
            var lordHelp = Label(font, leftFace.transform, "ロード変更", .03f, .014f, .97f, .138f, 12, Gold);
            lordHelp.verticalOverflow = VerticalWrapMode.Overflow;
            left.onClick.AddListener(LordDialog);

            var cards = profile.BattleCards();
            for (int i = 0; i < cards.Length; i++)
            {
                int index = i;
                int col = i % 4;
                bool upper = i < 4;
                float x = .205f + col * .194f, y = upper ? .511f : .055f;
                var tile = CardTile.Create(font, fixedDeck, cards[i].name, x, y, x + .186f, y + .434f, i == 7);
                tile.Set(cards[i], Portrait(cards[i]), profile.Level(cards[i]), i == 7 ? "専用" : "");
                tile.meter.transform.parent.gameObject.SetActive(false);
                if (i == slot)
                {
                    tile.button.image.color = Mint;
                    Box(tile.button.transform, "交換枠", .04f, .95f, .96f, 1, Mint);
                }
                tile.button.onClick.AddListener(() =>
                {
                    if (index == CardProfile.DeckSize) Detail(cards[index], false);
                    else
                    {
                        slot = index;
                        deckNotice = null;
                        BuildPage(ScrollValue());
                    }
                });
            }

            var selectedCard = cards[slot];
            var selected = Box(page, "選択中の入れ替え先", .037f, .538f, .963f, .583f, new Color32(16, 42, 52, 255));
            Label(font, selected.transform, deckNotice ?? $"入替先 {slot + 1}　{selectedCard.name}",
                .022f, 0, .723f, 1, 15, Mint, TextAnchor.MiddleLeft, true).verticalOverflow = VerticalWrapMode.Overflow;
            Label(font, selected.transform, $"平均 {cards.Average(card => card.cost):0.0}",
                .742f, 0, .979f, 1, 13, Muted, TextAnchor.MiddleRight).verticalOverflow = VerticalWrapMode.Overflow;
            Label(font, page, "カード一覧", .049f, .457f, .303f, .532f, 17, Ivory, TextAnchor.MiddleLeft, true);
            bool filtered = ownedOnly || typeFilter > 0;
            string filter = typeFilter > 0 ? TypeLabels[typeFilter] + (ownedOnly ? "・所持" : "") : ownedOnly ? "所持のみ" : "絞り込み";
            Action(font, page, filter, .312f, .462f, .57f, .531f, filtered ? Gold : Slab, filtered ? Ink : Ivory, 14, FilterDialog);
            Action(font, page, "並べ替え  " + SortLabels[sort], .583f, .462f, .952f, .531f, Line, Ivory, 14, SortDialog);

            var eligible = library.cards.Where(c => !c.Dedicated && (!ownedOnly || profile.Owns(c.key)) &&
                (typeFilter == 0 || c.type == CardTypes[typeFilter]));
            eligible = sort switch
            {
                1 => eligible.OrderBy(c => c.cost),
                2 => eligible.OrderByDescending(c => c.Tier),
                3 => eligible.OrderByDescending(c => profile.Owns(c.key) ? profile.Level(c) : 0),
                _ => eligible.OrderByDescending(c => Array.IndexOf(profile.Active.cards, c.key) >= 0)
                    .ThenByDescending(c => profile.Owns(c.key))
            };
            BuildGallery(eligible.ToArray(), .105f, .450f, scroll, false);
        }

        void FilterDialog()
        {
            var body = Dialog("カードの絞り込み");
            Label(font, body, "カードの絞り込み", .05f, .861f, .71f, .976f, 23, Ivory, TextAnchor.MiddleLeft, true);
            Label(font, body, "所持状況", .05f, .710f, .94f, .815f, 16, Gold, TextAnchor.MiddleLeft);
            Action(font, body, "すべて", .05f, .568f, .487f, .710f, !ownedOnly ? Gold : Line,
                !ownedOnly ? Ink : Ivory, 17, () => { ownedOnly = false; BuildPage(); FilterDialog(); });
            Action(font, body, "所持のみ", .511f, .568f, .95f, .710f, ownedOnly ? Gold : Line,
                ownedOnly ? Ink : Ivory, 17, () => { ownedOnly = true; BuildPage(); FilterDialog(); });
            Label(font, body, "カードの種類", .05f, .430f, .94f, .535f, 16, Gold, TextAnchor.MiddleLeft);
            for (int index = 0; index < TypeLabels.Length; index++)
            {
                int choice = index;
                float x = index % 2 == 0 ? .05f : .511f;
                float y = index < 2 ? .28f : .107f;
                bool selected = typeFilter == index;
                Action(font, body, TypeLabels[index], x, y, x + .437f, y + .145f, selected ? Gold : Line,
                    selected ? Ink : Ivory, 16, () => { typeFilter = choice; BuildPage(); });
            }
        }

        void SortDialog()
        {
            var options = Dialog("カードの並べ替え");
            Label(font, options, "カードの並べ替え", .055f, .879f, .681f, .98f, 23, Ivory, TextAnchor.MiddleLeft, true);
            for (int i = 0; i < SortOptions.Length; i++)
            {
                int index = i;
                float y = .096f + (3 - i) * .174f;
                Action(font, options, SortOptions[i] + (sort == i ? "  ✓" : ""), .07f, y, .93f, y + .128f,
                    sort == i ? Gold : Line, sort == i ? Ink : Ivory, 17, () => { sort = index; BuildPage(); });
            }
        }

        void BuildGrowth(float scroll)
        {
            var owned = library.cards.Where(c => !c.Dedicated && profile.Owns(c.key));
            var eligible = owned.OrderByDescending(ReadyToUpgrade).ThenByDescending(c => profile.Level(c)).ToArray();
            int ready = eligible.Count(ReadyToUpgrade);
            var shown = upgradeableOnly ? eligible.Where(ReadyToUpgrade).ToArray() : eligible;
            var focused = eligible.FirstOrDefault(card => card.key == growthFocus) ?? shown.FirstOrDefault();
            growthFocus = focused?.key;
            Label(font, page, growthNotice ?? $"強化可能 {ready} 枚",
                .048f, .845f, .69f, .904f, 17, Gold, TextAnchor.MiddleLeft, true);
            Action(font, page, "ガチャへ", .712f, .837f, .952f, .904f, Line, Ivory, 15, () => Show(Page.Gacha));
            Action(font, page, $"すべて {eligible.Length}", .048f, .758f, .489f, .829f, !upgradeableOnly ? Gold : Slab,
                !upgradeableOnly ? Ink : Ivory, 15, () => { upgradeableOnly = false; growthNotice = null; BuildPage(); });
            Action(font, page, $"強化可能 {ready}", .509f, .758f, .952f, .829f, upgradeableOnly ? Gold : Slab,
                upgradeableOnly ? Ink : Ivory, 15, () =>
                {
                    upgradeableOnly = true;
                    growthFocus = eligible.FirstOrDefault(ReadyToUpgrade)?.key;
                    growthNotice = null;
                    BuildPage();
                });
            if (shown.Length > 0) BuildGallery(shown, .385f, .747f, scroll, true);
            else
            {
                var empty = Box(page, "強化対象なし", .047f, .417f, .953f, .741f, Slab);
                Label(font, empty.transform, "強化できるカードがありません", .055f, .51f, .945f, .86f, 18, Ivory);
                Label(font, empty.transform, "召喚で同じカードを引くとソウルを獲得します", .065f, .201f, .935f, .52f, 15, Muted);
            }
            if (focused != null) BuildUpgradePanel(focused);
        }

        void BuildUpgradePanel(DeckCard card)
        {
            bool ready = ReadyToUpgrade(card);
            int level = profile.Level(card);
            bool capped = level >= CardProfile.MaxLevel;
            int souls = profile.Owned(card.key).souls, need = profile.Needed(card);
            var outer = Box(page, "選択カードの強化", .047f, .108f, .953f, .372f, ready ? Gold : Line);
            var frame = Box(outer.transform, "カード育成プレビュー", 0, 0, 1, 1, Slab);
            Inset(frame.rectTransform, 1.6f);
            Art(frame.transform, card.name, .038f, .337f, .275f, .943f, Portrait(card));
            Label(font, frame.transform, card.name, .308f, .729f, .965f, .956f, 20, Ivory, TextAnchor.MiddleLeft, true);
            Label(font, frame.transform, capped ? "最大レベル" : $"Lv{level} → Lv{level + 1}", .308f, .535f, .646f, .744f,
                16, ready ? Gold : Muted, TextAnchor.MiddleLeft);
            Label(font, frame.transform, capped ? "" : $"ソウル {souls} / {need}", .621f, .535f, .967f, .744f,
                14, ready ? Mint : Ivory, TextAnchor.MiddleRight);
            if (!capped)
                Label(font, frame.transform, UpgradePreview(card, level).Replace("　攻撃 ", "\n攻撃 "), .308f, .302f, .96f, .55f,
                    15, Ivory, TextAnchor.MiddleLeft).verticalOverflow = VerticalWrapMode.Overflow;
            Action(font, frame.transform, "詳細", .038f, .041f, .277f, .29f, Line, Ivory, 16, () => Detail(card, false));
            var primary = Action(font, frame.transform, ready ? "強化する" : capped ? "最大レベル" : $"あと {need - souls} ソウル",
                .305f, .041f, .965f, .29f, ready ? Gold : Ink, ready ? Ink : Muted, 18, () =>
                {
                    if (!profile.Upgrade(card)) return;
                    growthNotice = card.name + "が Lv" + profile.Level(card) + " に上昇";
                    BuildPage(ScrollValue());
                });
            primary.interactable = ready;
        }

        bool ReadyToUpgrade(DeckCard card) => profile.Level(card) < CardProfile.MaxLevel &&
            profile.Owned(card.key).souls >= profile.Needed(card);

        void BuildGallery(DeckCard[] cards, float bottom, float top, float scroll, bool growth)
        {
            var view = Box(page, "スクロールするカード一覧", .047f, bottom, .953f, top, Ink);
            if (cards.Length == 0)
            {
                Label(font, view.transform, "条件に合うカードがありません", 0, .35f, 1, .66f, 16, Muted);
                return;
            }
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
                string caption = growth ? (profile.Level(card) >= CardProfile.MaxLevel ? "最大Lv" :
                    profile.Owned(card.key).souls + " / " + profile.Needed(card)) : card.role;
                tile.Set(card, Portrait(card), owned ? profile.Level(card) : 0, caption);
                if (!growth && (inDeck || !owned))
                {
                    var status = Box(tile.art.transform, "所持と編成の状態", 0, 0, 1, .227f,
                        inDeck ? new Color32(17, 56, 62, 231) : new Color32(9, 16, 29, 227));
                    var tag = Label(font, status.transform, inDeck ? "編成中" : "未所持", 0, 0, 1, 1, 12,
                        inDeck ? Mint : Muted);
                    tag.verticalOverflow = VerticalWrapMode.Overflow;
                }
                if (growth && ReadyToUpgrade(card))
                {
                    var upgrade = Box(tile.art.transform, "強化可能", 0, 0, 1, .227f, Gold);
                    Label(font, upgrade.transform, "強化可", 0, 0, 1, 1, 12, Ink).verticalOverflow = VerticalWrapMode.Overflow;
                }
                if (growth)
                {
                    var track = Box(tile.art.transform, "強化素材の進捗", 0, 0, 1, .047f, Ink);
                    float progress = profile.Level(card) >= CardProfile.MaxLevel ? 1 :
                        Mathf.Clamp01(profile.Owned(card.key).souls / (float)profile.Needed(card));
                    Box(track.transform, "取得済みの割合", 0, 0, progress, 1, progress >= 1 ? Gold : Mint);
                }
                if (inDeck && !growth) tile.button.image.color = Mint;
                if (!owned) tile.art.color = new Color(.46f, .46f, .55f);
                if (growth && growthFocus == card.key)
                {
                    tile.button.image.color = Mint;
                    Box(tile.button.transform, "選択中", .04f, .946f, .96f, 1, Mint);
                }
                tile.button.onClick.AddListener(() =>
                {
                    if (!growth) { Detail(card, true); return; }
                    growthFocus = card.key;
                    growthNotice = null;
                    BuildPage(ScrollValue());
                });
            }
            Canvas.ForceUpdateCanvases();
            listScroll.verticalNormalizedPosition = Mathf.Clamp01(scroll);
        }

        float ScrollValue() => listScroll == null ? 1 : Mathf.Clamp01(listScroll.verticalNormalizedPosition);

        RectTransform Dialog(string name)
        {
            if (dialog) { dialog.gameObject.SetActive(false); Destroy(dialog.gameObject); }
            var scrim = Button(container, name, 0, 0, 1, 1, new Color(0, 0, 0, .75f));
            scrim.transition = Selectable.Transition.None;
            scrim.onClick.AddListener(CloseDialog);
            dialog = (RectTransform)scrim.transform;
            var frame = Box(dialog, "詳細パネル", .043f, .150f, .957f, .833f, Gold).rectTransform;
            var body = Box(frame, name, 0, 0, 1, 1, Slab);
            Inset(body.rectTransform, 1.6f);
            var shield = body.gameObject.AddComponent<Button>();
            shield.transition = Selectable.Transition.None;
            body.raycastTarget = true;
            Action(font, body.transform, "閉じる", .72f, .857f, .949f, .975f, Ink, Ivory, 16, CloseDialog);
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
                Label(font, button.transform, lord.name + (selected ? "  編成中" : ""), .251f, .635f, .982f, .973f,
                    17, selected ? Mint : Ivory, TextAnchor.MiddleLeft, true);
                Label(font, button.transform, lord.ability + " ・ マナ " + lord.cost, .251f, .379f, .982f, .65f,
                    14, Gold, TextAnchor.MiddleLeft);
                Label(font, button.transform, lord.desc, .251f, .030f, .982f, .389f, 13, Muted, TextAnchor.MiddleLeft);
                button.onClick.AddListener(() =>
                {
                    profile.SetLord(lord.key);
                    deckNotice = lord.name + "を編成しました";
                    BuildPage(ScrollValue());
                });
            }
        }

        void Detail(DeckCard card, bool replacing)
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
            else if (card.spell.ward > 0) stats += $"\n被ダメージ {card.spell.ward * scale:P0} 減少";
            else if (card.spell.haste > 0) stats += $"\n移動速度 {1 + card.spell.haste * scale:0.00} 倍";
            else if (card.spell.heal > 0) stats += $"\n回復 {card.spell.heal * scale:0} × {card.spell.pulses}";
            Label(font, frame, stats, .515f, .459f, .954f, .767f, 17, Ivory, TextAnchor.MiddleLeft);

            Label(font, frame, "効果", .052f, .387f, .948f, .462f, 16, Gold, TextAnchor.MiddleLeft, true);
            string effect = card.spell != null && card.spell.ward > 0 ?
                $"範囲内の味方の被ダメージを {card.spell.buffDuration:0} 秒間減らす。" : card.desc;
            Label(font, frame, effect, .052f, .23f, .948f, .389f, 17, Ivory, TextAnchor.UpperLeft);
            if (replacing)
            {
                int source = Array.IndexOf(profile.Active.cards, card.key);
                bool currentSlot = source == slot;
                var activeCard = library.Card(profile.Active.cards[slot]);
                Label(font, frame, currentSlot ? "選択中の枠に編成済み" : owned ? $"入替先 {slot + 1}　{activeCard.name}" :
                    "召喚で入手できます", .053f, .160f, .947f, .226f, 14, Muted, TextAnchor.MiddleLeft);
                string label = currentSlot ? "編成中" : owned ? source >= 0 ? $"枠 {source + 1} と {slot + 1} を入れ替える" :
                    "このカードに入れ替える" : "ガチャへ";
                var action = Action(font, frame, label, .053f, .049f, .947f, .155f, currentSlot ? Ink : Gold, currentSlot ? Muted : Ink, 17, () =>
                {
                    if (!owned) { Show(Page.Gacha); return; }
                    if (!(source >= 0 ? profile.Swap(source, slot) : profile.Replace(slot, card.key))) return;
                    deckNotice = $"枠 {slot + 1}　{card.name} に変更";
                    BuildPage(ScrollValue());
                });
                action.interactable = !currentSlot;
            }
        }

        static string UpgradePreview(DeckCard card, int level)
        {
            float before = CardProfile.Scale(level), after = CardProfile.Scale(level + 1);
            if (card.fighter != null) return $"HP {card.fighter.hp * before:0} → {card.fighter.hp * after:0}　攻撃 {card.fighter.damage * before:0} → {card.fighter.damage * after:0}";
            var spell = card.spell;
            if (spell.ward > 0) return $"軽減 {spell.ward * before:P0} → {spell.ward * after:P0}";
            if (spell.haste > 0) return $"移動 {1 + spell.haste * before:0.00}倍 → {1 + spell.haste * after:0.00}倍";
            if (spell.heal > 0) return $"回復 {spell.heal * before:0} → {spell.heal * after:0}";
            float damage = spell.damage > 0 ? spell.damage : spell.dps;
            return $"{(spell.damage > 0 ? "ダメージ" : "毎秒ダメージ")} {damage * before:0} → {damage * after:0}";
        }
    }
}
