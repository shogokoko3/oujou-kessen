using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;
using static Oujou.Comparison.MenuWidgets;

namespace Oujou.Comparison
{
    public sealed partial class ProgressionMenu
    {
        static readonly string[] GateKeys = { "royal", "frost", "ember" };
        static readonly string[] GateNames = { "王城の門", "氷晶の門", "熾火の門" };
        static readonly string[] GateThemes = { "兵団・守備", "氷・水・術式", "竜・魔獣・炎" };
        static readonly string[] GateExamples = { "剣士・弓兵・鉄壁の巨兵", "大雷・守りの光・天罰の雷", "飛竜・業火・炎の柱" };
        static readonly Color[] GateColors = { Gold, new Color32(139, 211, 253, 255), new Color32(247, 138, 94, 255) };
        static readonly Vector2 GateCenter = new Vector2(.5f, .555f);
        DrawResult[] draws;
        Coroutine summon;
        RectTransform results, cinematic, featured;
        CardTile[] rewardCards;
        RectTransform[] seals;
        bool[] revealed;
        Text summary, retryCopy;
        Button resultAction, resultBack;
        int flipsRunning;
        bool allShown;

        void BuildGacha()
        {
            for (int i = 0; i < GateKeys.Length; i++)
            {
                int chosen = i;
                float x = .047f + i * .304f;
                bool selected = gate == i;
                Action(font, page, GateNames[i], x, .82f, x + .299f, .90f, selected ? GateColors[i] : Line,
                    selected ? Ink : Ivory, 16, () => { gate = chosen; BuildPage(); });
            }
            var frame = Box(page, "召喚門の背景", .046f, .358f, .954f, .805f, GateColors[gate]).rectTransform;
            var visual = Art(frame, "門の間", 0, 0, 1, 1, LoadArt("Gates/" + GateKeys[gate]));
            Inset(visual.rectTransform, 1.6f);
            Art(frame, "門扉", .172f, .15f, .828f, .975f, LoadArt("Gates/" + GateKeys[gate] + "-door"), false);
            Art(frame, "陰影", 0, 0, 1, 1, Resources.Load<Texture2D>("Comparison/Shell/shade"), false);
            Label(titleFont, frame, GateNames[gate], .07f, .090f, .93f, .26f, 28, Ivory, TextAnchor.MiddleLeft, true);
            Label(font, frame, GateThemes[gate], .073f, .020f, .93f, .112f, 16, Ivory, TextAnchor.MiddleLeft);

            Label(font, page, "出やすいカード", .049f, .313f, .69f, .357f, 15, GateColors[gate], TextAnchor.MiddleLeft, true);
            Label(font, page, GateExamples[gate], .049f, .274f, .95f, .316f, 16, Ivory, TextAnchor.MiddleLeft);
            Label(font, page, $"レジェンド確定まで あと {50 - profile.Pity} 回", .049f, .225f, .73f, .268f, 14, Muted, TextAnchor.MiddleLeft);
            Action(font, page, "提供割合", .75f, .218f, .951f, .275f, Line, Ivory, 13, RatesDialog);
            Action(font, page, "1回召喚", .049f, .128f, .371f, .209f, Line, Ivory, 20, () => BeginSummon(1));
            Action(font, page, "10連召喚", .386f, .128f, .951f, .209f, Gold, Ink, 23, () => BeginSummon(10));
            Label(font, page, "無料で召喚できます", .049f, .097f, .951f, .124f, 13, Muted).verticalOverflow = VerticalWrapMode.Overflow;
        }

        void RatesDialog()
        {
            var frame = Dialog("提供割合");
            Label(font, frame, "提供割合", .055f, .88f, .69f, .98f, 25, Ivory, TextAnchor.MiddleLeft, true);
            Label(font, frame, "レジェンド 12%\nゴールド 20%\nシルバー 30%\nブロンズ 38%",
                .055f, .52f, .945f, .83f, 20, Ivory, TextAnchor.MiddleLeft);
            Label(font, frame, GateNames[gate] + " ・ " + GateExamples[gate], .055f, .419f, .945f, .508f, 16, GateColors[gate], TextAnchor.MiddleLeft, true);
            Label(font, frame, "同じレア度に対象カードがある場合、60%はその中から選ばれます。\n50回以内にレジェンド確定。",
                .055f, .086f, .945f, .391f, 19, Ivory, TextAnchor.UpperLeft);
        }

        public void BeginSummon(int count)
        {
            if (current != Page.Gacha || summon != null) return;
            bool fromResults = results && results.gameObject.activeInHierarchy;
            DismissResults();
            draws = profile.Draw(count, gate);
            Vector2 source = fromResults ? new Vector2(.775f, .074f) :
                count == 1 ? new Vector2(.21f, .169f) : new Vector2(.668f, .169f);
            summon = StartCoroutine(AnimateGate(source));
        }

        void DismissResults()
        {
            if (results) { results.gameObject.SetActive(false); Destroy(results.gameObject); }
            if (cinematic) { cinematic.gameObject.SetActive(false); Destroy(cinematic.gameObject); }
            results = null;
            cinematic = null;
        }

        RawImage Light(Transform parent, string name, Vector2 point, Vector2 size, Texture texture)
        {
            var light = Art(parent, name, point.x, point.y, point.x, point.y, texture, false);
            light.rectTransform.sizeDelta = size;
            light.color = Color.clear;
            return light;
        }

        IEnumerator AnimateGate(Vector2 source)
        {
            var scene = Box(container, "召喚演出", 0, 0, 1, 1, Color.clear);
            scene.raycastTarget = true;
            cinematic = scene.rectTransform;
            var chamber = Box(cinematic, "門の間の転換", 0, 0, 1, 1, Ink);
            var entrance = chamber.gameObject.AddComponent<CanvasGroup>();
            entrance.alpha = 0;
            string path = "Gates/" + GateKeys[gate];
            Texture2D glow = Resources.Load<Texture2D>("Comparison/Shell/glow");
            Art(chamber.transform, "召喚の間", 0, .102f, 1, 1, LoadArt(path));
            Art(chamber.transform, "門の陰影", 0, .102f, 1, 1, Resources.Load<Texture2D>("Comparison/Shell/shade"), false);
            var doors = LoadArt(path + "-door");
            var relief = LoadArt(path + "-relief");
            var threshold = Light(chamber.transform, "門の奥の光", GateCenter, new Vector2(156, 280), glow);
            var doorBounds = Rect(chamber.transform, "門枠", .09f, .305f, .91f, .797f);
            doorBounds.gameObject.AddComponent<RectMask2D>();
            var left = Art(doorBounds, "左の扉", .049f, 0, .5f, 1, doors, false);
            var right = Art(doorBounds, "右の扉", .5f, 0, .951f, 1, doors, false);
            left.uvRect = new UnityEngine.Rect(0, 0, .5f, 1);
            right.uvRect = new UnityEngine.Rect(.5f, 0, .5f, 1);
            var leftMark = Art(left.transform, "左の刻印", 0, 0, 1, 1, relief, false);
            var rightMark = Art(right.transform, "右の刻印", 0, 0, 1, 1, relief, false);
            leftMark.uvRect = left.uvRect;
            rightMark.uvRect = right.uvRect;
            var engraving = new Material(Resources.Load<Shader>("Comparison/Deck/Gates/Engraving"));
            leftMark.material = rightMark.material = engraving;
            var energy = Light(cinematic, "門へ飛ぶ光", source, new Vector2(62, 80), glow);
            var impact = Light(cinematic, "着弾の閃光", GateCenter, new Vector2(134, 145), glow);
            var sparks = new RawImage[17];
            var motes = new RawImage[13];
            for (int i = 0; i < sparks.Length; i++) sparks[i] = Light(cinematic, "集約する光", source, Vector2.one * (5 + i % 5), glow);
            for (int i = 0; i < motes.Length; i++) motes[i] = Light(cinematic, "着弾の火花", GateCenter, Vector2.one * (4 + i % 4), glow);
            var skip = Action(font, cinematic, "結果を見る", .60f, .027f, .950f, .102f, Line, Ivory, 17, ShowAllResults);
            skip.transform.SetAsLastSibling();
            var atmosphere = LoadArt("Gates/mist");
            var vapor = new RawImage[6];
            for (int i = 0; i < vapor.Length; i++)
            {
                vapor[i] = Light(chamber.transform, "門から漏れる瘴気", GateCenter, new Vector2(195 + 37 * (i % 3), 110), atmosphere);
                vapor[i].rectTransform.SetSiblingIndex(threshold.transform.GetSiblingIndex() + 1);
            }
            cinematic.gameObject.AddComponent<GateMaterialLifetime>().material = engraving;
            Color tint = GateColors[gate];
            const float hit = 1.34f, unlock = 2.23f, release = 3.68f, finish = 4.63f;
            float elapsed = 0;
            bool released = false;
            while (elapsed < finish)
            {
                elapsed += Time.unscaledDeltaTime;
                entrance.alpha = Ease((elapsed - .32f) / .53f);
                float charge = Ease(elapsed / .91f);
                float flight = Mathf.Pow(Mathf.Clamp01((elapsed - .88f) / (hit - .88f)), 1.48f);
                Vector2 delta = Vector2.Scale(GateCenter - source, cinematic.rect.size);
                energy.rectTransform.anchoredPosition = flight * delta + Vector2.right * Mathf.Sin(flight * Mathf.PI) * 24;
                energy.rectTransform.localScale = Vector3.one * Mathf.Lerp(.24f, 1.42f, charge);
                energy.color = WithAlpha(tint, charge * (1 - Ease((elapsed - hit) / .14f)));
                for (int i = 0; i < sparks.Length; i++)
                {
                    float t = Mathf.Clamp01((elapsed - i * .032f) / .70f);
                    float orbit = i * 2.39996f + t * 2.4f;
                    float distance = Mathf.Lerp(111, 0, t);
                    sparks[i].rectTransform.anchoredPosition = new Vector2(Mathf.Cos(orbit), Mathf.Sin(orbit) * .68f) * distance;
                    sparks[i].color = WithAlpha(tint, Mathf.Sin(t * Mathf.PI) * .92f);
                }
                float pulse = Mathf.Clamp01((elapsed - hit) / .52f);
                impact.rectTransform.localScale = Vector3.one * Mathf.Lerp(.35f, 1.6f, Ease(pulse));
                impact.color = WithAlpha(tint, Mathf.Sin(pulse * Mathf.PI) * (1 - pulse) * .94f);
                for (int i = 0; i < motes.Length; i++)
                {
                    float t = Mathf.Clamp01((elapsed - hit - i * .008f) / .71f);
                    float angle = i * 2.39996f;
                    motes[i].rectTransform.anchoredPosition = new Vector2(Mathf.Cos(angle), Mathf.Sin(angle) * .85f) * Ease(t) * (45 + i * 6);
                    motes[i].color = WithAlpha(tint, Mathf.Sin(t * Mathf.PI) * (1 - t));
                }
                float unseal = Ease((elapsed - unlock) / (release - unlock));
                float latch = Mathf.Clamp01((elapsed - unlock) / .38f);
                float tremor = 3.8f * Mathf.Sin(latch * 14) * Mathf.Sin(latch * Mathf.PI);
                float opening = cinematic.rect.width * (.281f * unseal);
                left.rectTransform.anchoredPosition = new Vector2(-opening - tremor, 0);
                right.rectTransform.anchoredPosition = new Vector2(opening + tremor, 0);
                left.color = right.color = WithAlpha(Color.white, 1 - Ease((unseal - .73f) / .27f));
                engraving.SetFloat("_Reach", Ease((elapsed - hit) / .83f) * .94f);
                engraving.SetColor("_Glow", WithAlpha(tint, Ease((elapsed - hit) / .15f) * (1 - Ease((unseal - .28f) / .72f))));
                threshold.color = WithAlpha(tint, Ease((elapsed - hit) / .47f) * (.48f + unseal * .37f));
                for (int i = 0; i < vapor.Length; i++)
                {
                    float t = Mathf.Clamp01((elapsed - unlock - i * .09f) / 2.12f);
                    float side = i % 2 == 0 ? -1 : 1;
                    vapor[i].rectTransform.anchoredPosition = new Vector2(side * t * (43 + i * 11), -t * (78 + i * 9));
                    vapor[i].rectTransform.localScale = Vector3.one * Mathf.Lerp(.32f, 1.18f, Ease(t));
                    vapor[i].rectTransform.localRotation = Quaternion.Euler(0, 0, side * (5 + i * 3) * t);
                    vapor[i].color = WithAlpha(tint, Mathf.Sin(t * Mathf.PI) * .33f);
                }
                if (elapsed >= release && !released)
                {
                    released = true;
                    skip.gameObject.SetActive(false);
                    BuildResults(false);
                }
                yield return null;
            }
            summon = null;
        }

        static Color WithAlpha(Color tint, float alpha) => new Color(tint.r, tint.g, tint.b, alpha);
        static float Ease(float t) => Mathf.SmoothStep(0, 1, t);

        public void ShowAllResults()
        {
            if (draws == null) return;
            if (summon != null) StopCoroutine(summon);
            summon = null;
            DismissResults();
            BuildResults(true);
        }

        void BuildResults(bool all)
        {
            var board = Box(container, "召喚結果", 0, 0, 1, 1, all ? Ink : Color.clear);
            board.raycastTarget = true;
            results = board.rectTransform;
            var swipe = results.gameObject.AddComponent<GachaSwipeInput>();
            swipe.menu = this;
            featured = Rect(results, "最上位の召喚", .042f, .727f, .958f, .96f);
            if (!all)
            {
                Label(titleFont, featured, "封印を解く", .045f, .657f, .95f, .974f, 27, Ivory, TextAnchor.MiddleLeft, true);
                Box(results, "結果欄の下地", 0, 0, 1, .09f, Ink);
            }
            var status = Box(results, "解放状況", .041f, .618f, .959f, .705f, new Color32(9, 19, 32, 221));
            summary = Label(font, status.transform, "", 0, 0, 1, 1, 16, Ivory);

            rewardCards = new CardTile[draws.Length];
            seals = new RectTransform[draws.Length];
            revealed = new bool[draws.Length];
            allShown = false;
            flipsRunning = 0;
            for (int i = 0; i < draws.Length; i++)
            {
                int col = i % 5, row = i / 5;
                float x = draws.Length == 1 ? .267f : .041f + col * .185f;
                float width = draws.Length == 1 ? .466f : .177f;
                float y = draws.Length == 1 ? .182f : .371f - row * .226f;
                float height = draws.Length == 1 ? .409f : .213f;
                var tile = CardTile.Create(font, results, draws[i].card.name, x, y, x + width, y + height);
                tile.Set(draws[i].card, Portrait(draws[i].card), 0, ResultCaption(i));
                tile.level.transform.parent.gameObject.SetActive(true);
                tile.level.text = draws[i].card.rarity;
                tile.role.color = draws[i].promoted ? Tier(draws[i].card.rarity) : Muted;
                string rarity = SealedRarity(i);
                var seal = Box(tile.button.transform, "閉じたカード", 0, 0, 1, 1, Tier(rarity));
                seal.raycastTarget = !all;
                var inner = Box(seal.transform, "封印", 0, 0, 1, 1, Slab);
                Inset(inner.rectTransform, 2);
                var art = Art(inner.transform, "門を刻んだ裏面", 0, 0, 1, 1, LoadArt("Gates/" + GateKeys[gate]));
                art.color = new Color(.58f, .67f, .80f, 1);
                var sealLabel = Box(inner.transform, "封印のレア度枠", .16f, .11f, .84f, .32f, Ink);
                Label(font, sealLabel.transform, rarity, 0, 0, 1, 1, 16, Tier(rarity), bold: true);
                var sealButton = seal.gameObject.AddComponent<Button>();
                sealButton.transition = Selectable.Transition.None;
                int index = i;
                sealButton.onClick.AddListener(() => RevealReward(index));
                seals[i] = seal.rectTransform;
                rewardCards[i] = tile;
                revealed[i] = all;
                seal.gameObject.SetActive(!all);
                tile.button.onClick.AddListener(() =>
                {
                    if (revealed[index] && !seals[index].GetComponent<Image>().raycastTarget)
                        Detail(draws[index].card, false);
                });
                if (!all) StartCoroutine(ReleaseCard((RectTransform)tile.button.transform, GateCenter - new Vector2(x + width * .5f, y + height * .5f), i));
            }
            resultBack = Action(font, results, "ガチャへ戻る", .044f, .028f, .455f, .116f, Line, Ivory, 16, () => Show(Page.Gacha));
            resultAction = Action(font, results, "結果を見る", .473f, .035f, .956f, .115f, Gold, Ink, 18,
                () => { if (allShown) BeginSummon(draws.Length); else ShowAllResults(); });
            retryCopy = resultAction.GetComponentInChildren<Text>();
            UpdateResultsSummary();
        }

        string SealedRarity(int index) => draws[index].promoted ? draws[index].card.Tier switch { 3 => "GR", 2 => "SR", _ => "BR" }
            : draws[index].card.rarity;

        string ResultCaption(int index)
        {
            var result = draws[index];
            string status = result.unlocked ? "新規" : "+" + result.souls;
            return result.promoted ? "昇格 " + status : status;
        }

        IEnumerator ReleaseCard(RectTransform card, Vector2 displacement, int index)
        {
            var group = card.gameObject.AddComponent<CanvasGroup>();
            group.alpha = 0;
            group.blocksRaycasts = false;
            Vector2 origin = Vector2.Scale(displacement, results.rect.size);
            yield return new WaitForSecondsRealtime(index * .076f);
            if (!card || !card.gameObject.activeInHierarchy) yield break;
            for (float t = 0; t < .81f; t += Time.unscaledDeltaTime)
            {
                if (!card || !card.gameObject.activeInHierarchy) yield break;
                float p = Ease(t / .81f);
                card.anchoredPosition = origin * (1 - p) + Vector2.up * (Mathf.Sin(p * Mathf.PI) * (39 + index * 2));
                card.localRotation = Quaternion.Euler(0, Mathf.Lerp(index % 2 == 0 ? -360 : 360, 0, p),
                    Mathf.Sin(p * Mathf.PI) * (index % 2 == 0 ? 19 : -19));
                card.localScale = Vector3.one * Mathf.Lerp(.16f, 1, p);
                group.alpha = Mathf.Clamp01(p * 5);
                yield return null;
            }
            card.anchoredPosition = Vector2.zero;
            card.localRotation = Quaternion.identity;
            card.localScale = Vector3.one;
            group.alpha = 1;
            group.blocksRaycasts = true;
        }

        internal void RevealAt(Vector2 from, Vector2 to)
        {
            if (seals == null || !results || !results.gameObject.activeSelf || allShown) return;
            int steps = Mathf.Max(1, Mathf.CeilToInt(Vector2.Distance(from, to) / 11));
            for (int step = 0; step <= steps; step++)
            {
                Vector2 sample = Vector2.Lerp(from, to, step / (float)steps);
                for (int i = 0; i < seals.Length; i++)
                {
                    if (revealed[i]) continue;
                    var group = seals[i].transform.parent.GetComponent<CanvasGroup>();
                    if (group && !group.blocksRaycasts) continue;
                    if (RectTransformUtility.RectangleContainsScreenPoint(seals[i], sample)) RevealReward(i);
                }
            }
        }

        void RevealReward(int index)
        {
            if (revealed[index]) return;
            revealed[index] = true;
            flipsRunning++;
            var tile = rewardCards[index];
            StartCoroutine(Flip((RectTransform)tile.button.transform, seals[index], tile.button.image, draws[index].promoted));
            UpdateResultsSummary();
        }

        IEnumerator Flip(RectTransform card, RectTransform cover, Image border, bool promoted)
        {
            float duration = promoted ? .69f : .43f;
            Color color = border.color;
            var mask = cover.gameObject.AddComponent<CanvasGroup>();
            var coverImage = cover.GetComponent<Image>();
            for (float t = 0; t < duration; t += Time.unscaledDeltaTime)
            {
                if (!card || !cover || !card.gameObject.activeInHierarchy) yield break;
                float p = Mathf.Clamp01(t / duration);
                card.localRotation = Quaternion.Euler(0, p < .5f ? 180 * p : 180 * (p - 1), 0);
                card.localScale = Vector3.one * (1 + .10f * Mathf.Sin(p * Mathf.PI));
                if (p >= .5f)
                {
                    mask.alpha = 0;
                    if (promoted) border.color = Color.Lerp(color, Color.white, Mathf.Sin(p * Mathf.PI) * .86f);
                }
                yield return null;
            }
            card.localScale = Vector3.one;
            card.localRotation = Quaternion.identity;
            mask.alpha = 0;
            mask.blocksRaycasts = false;
            coverImage.raycastTarget = false;
            border.color = color;
            flipsRunning--;
            UpdateResultsSummary();
        }

        void UpdateResultsSummary()
        {
            int open = revealed.Count(value => value);
            summary.text = open == draws.Length
                ? $"新規 {draws.Count(d => d.unlocked)}枚   昇格 {draws.Count(d => d.promoted)}枚   ソウル +{draws.Sum(d => d.souls)}"
                : $"{open} / {draws.Length} 枚解放　タップ・スワイプ";
            if (open != draws.Length || flipsRunning > 0 || allShown) return;
            allShown = true;
            summary.transform.parent.gameObject.SetActive(false);
            ResultTotal("新規", draws.Count(draw => draw.unlocked) + " 枚", .042f, .328f, Mint);
            ResultTotal("昇格", draws.Count(draw => draw.promoted) + " 枚", .345f, .632f, new Color32(216, 172, 240, 255));
            ResultTotal("ソウル", "+" + draws.Sum(draw => draw.souls), .65f, .958f, Gold);
            ((RectTransform)resultBack.transform).anchorMax = new Vector2(.292f, .116f);
            resultBack.GetComponentInChildren<Text>().text = "ガチャへ";
            ((RectTransform)resultAction.transform).anchorMin = new Vector2(.574f, .035f);
            Action(font, results, "育成へ", .306f, .03f, .558f, .116f, Line, Ivory, 16, () =>
            {
                growthFocus = draws.Select(draw => draw.card).Distinct().OrderByDescending(ReadyToUpgrade)
                    .ThenByDescending(card => profile.Owned(card.key).souls).First().key;
                upgradeableOnly = false;
                growthNotice = null;
                Show(Page.Growth);
            });
            retryCopy.text = draws.Length == 10 ? "もう一度 10連" : "もう一度 1回";
            Clear(featured);
            var strongest = draws.OrderByDescending(d => d.card.Tier).First().card;
            var frame = Box(featured, "最高レアのカード", 0, 0, 1, 1, Tier(strongest.rarity));
            var portrait = Art(frame.transform, strongest.name, 0, 0, 1, 1, Portrait(strongest));
            Inset(portrait.rectTransform, 2);
            Art(frame.transform, "陰影", 0, 0, 1, 1, Resources.Load<Texture2D>("Comparison/Shell/shade"), false);
            Label(titleFont, frame.transform, "召喚結果", .055f, .149f, .94f, .429f, 28, Ivory, TextAnchor.MiddleLeft, true);
            Label(font, frame.transform, strongest.rarity + "   " + strongest.name, .055f, .044f, .94f, .182f,
                18, Tier(strongest.rarity), TextAnchor.MiddleLeft, true);
        }

        void ResultTotal(string title, string value, float x0, float x1, Color color)
        {
            var frame = Box(results, title, x0, .618f, x1, .705f, Slab);
            Box(frame.transform, "集計の縁", .02f, .952f, .98f, 1, color);
            Label(font, frame.transform, title, .05f, .552f, .95f, .979f, 14, Muted).verticalOverflow = VerticalWrapMode.Overflow;
            Label(font, frame.transform, value, .04f, .039f, .96f, .61f, 21, color, bold: true).verticalOverflow = VerticalWrapMode.Overflow;
        }
    }

    public sealed class GachaSwipeInput : MonoBehaviour, IBeginDragHandler, IDragHandler
    {
        internal ProgressionMenu menu;
        public void OnBeginDrag(PointerEventData eventData) => menu.RevealAt(eventData.pressPosition, eventData.position);
        public void OnDrag(PointerEventData eventData) => menu.RevealAt(eventData.position - eventData.delta, eventData.position);
    }

    public sealed class GateMaterialLifetime : MonoBehaviour
    {
        internal Material material;
        void OnDestroy() { if (material) Destroy(material); }
    }
}
