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
        static readonly Color[] GateColors = { Gold, new Color32(139, 211, 253, 255), new Color32(247, 138, 94, 255) };
        DrawResult[] draws;
        Coroutine summon;
        RectTransform results, cinematic;
        CardTile[] rewardCards;
        RectTransform[] seals;
        bool[] revealed;
        Text summary;

        void BuildGacha()
        {
            for (int i = 0; i < GateKeys.Length; i++)
            {
                int chosen = i;
                float x = .047f + i * .304f;
                bool selected = gate == i;
                Action(font, page, GateNames[i], x, .827f, x + .299f, .899f, selected ? GateColors[i] : Slab,
                    selected ? Ink : Ivory, 15, () => { gate = chosen; BuildPage(); });
            }
            var frame = Box(page, "召喚門の背景", .046f, .315f, .954f, .806f, GateColors[gate]).rectTransform;
            var visual = Art(frame, "門の間", 0, 0, 1, 1, LoadArt("Gates/" + GateKeys[gate]));
            Inset(visual.rectTransform, 1.6f);
            Art(frame, "門扉", .172f, .19f, .828f, .974f, LoadArt("Gates/" + GateKeys[gate] + "-door"), false);
            Art(frame, "陰影", 0, 0, 1, 1, Resources.Load<Texture2D>("Comparison/Shell/shade"), false);
            Label(titleFont, frame, GateNames[gate], .07f, .103f, .93f, .267f, 27, Ivory, TextAnchor.MiddleLeft, true);
            Label(font, frame, GateThemes[gate], .073f, .037f, .93f, .12f, 15, Muted, TextAnchor.MiddleLeft);

            Label(font, page, "レジェンド 12% ・ 50回以内に確定", .051f, .263f, .949f, .314f, 15, Ivory);
            Label(font, page, $"確定まであと {50 - profile.Pity} 回", .051f, .225f, .949f, .27f, 14, Muted);
            Action(font, page, "1回召喚", .049f, .135f, .371f, .212f, Slab, Ivory, 20, () => BeginSummon(1));
            Action(font, page, "10連召喚", .386f, .135f, .951f, .212f, Gold, Ink, 22, () => BeginSummon(10));
        }

        public void BeginSummon(int count)
        {
            if (current != Page.Gacha || summon != null) return;
            if (results) { results.gameObject.SetActive(false); Destroy(results.gameObject); results = null; }
            draws = profile.Draw(count, gate);
            summon = StartCoroutine(AnimateGate());
        }

        IEnumerator AnimateGate()
        {
            var scene = Box(container, "召喚演出", 0, 0, 1, 1, Ink);
            scene.raycastTarget = true;
            cinematic = scene.rectTransform;
            Art(cinematic, "召喚の間", 0, .103f, 1, 1, LoadArt("Gates/" + GateKeys[gate]));
            Art(cinematic, "門の陰影", 0, .103f, 1, 1, Resources.Load<Texture2D>("Comparison/Shell/shade"), false);
            var doors = LoadArt("Gates/" + GateKeys[gate] + "-door");
            var left = Art(cinematic, "左の扉", .133f, .31f, .5f, .80f, doors, false);
            left.uvRect = new UnityEngine.Rect(0, 0, .5f, 1);
            var right = Art(cinematic, "右の扉", .5f, .31f, .867f, .80f, doors, false);
            right.uvRect = new UnityEngine.Rect(.5f, 0, .5f, 1);
            var energy = Art(cinematic, "門へ飛ぶ光", .43f, .225f, .57f, .36f,
                Resources.Load<Texture2D>("Comparison/Shell/glow"), false);
            var threshold = Art(cinematic, "開門の光", .16f, .294f, .84f, .84f,
                Resources.Load<Texture2D>("Comparison/Shell/glow"), false);
            threshold.color = Color.clear;
            var skip = Action(font, cinematic, "結果を見る", .60f, .027f, .950f, .099f, Slab, Ivory, 17, ShowAllResults);
            var sparks = new RawImage[9];
            var glow = Resources.Load<Texture2D>("Comparison/Shell/glow");
            for (int i = 0; i < sparks.Length; i++)
            {
                var spark = Art(cinematic, "集まる光", .484f, .282f, .516f, .314f, glow, false);
                sparks[i] = spark;
            }
            float elapsed = 0;
            while (elapsed < 3.05f)
            {
                elapsed += Time.unscaledDeltaTime;
                float gather = Mathf.SmoothStep(0, 1, elapsed / .70f);
                float flight = Mathf.SmoothStep(0, 1, (elapsed - .65f) / .5f);
                energy.rectTransform.anchoredPosition = new Vector2(0, flight * cinematic.rect.height * .266f);
                energy.rectTransform.localScale = Vector3.one * (.35f + gather * 1.6f);
                var tint = GateColors[gate];
                energy.color = new Color(tint.r, tint.g, tint.b, gather * (1 - Mathf.SmoothStep(0, 1, (elapsed - 1.15f) / .32f)));
                for (int i = 0; i < sparks.Length; i++)
                {
                    float t = Mathf.Clamp01((elapsed - i * .043f) / .83f);
                    float radius = (1 - t * t) * cinematic.rect.width * .42f;
                    float angle = i * 2.39996f + t * .9f;
                    sparks[i].rectTransform.anchoredPosition = new Vector2(Mathf.Cos(angle), Mathf.Sin(angle) * .68f) * radius;
                    sparks[i].color = new Color(tint.r, tint.g, tint.b, Mathf.Sin(t * Mathf.PI) * .86f);
                }
                float opening = Mathf.SmoothStep(0, 1, (elapsed - 1.49f) / 1.38f);
                float offset = cinematic.rect.width * .265f * opening;
                left.rectTransform.anchoredPosition = new Vector2(-offset, 0);
                right.rectTransform.anchoredPosition = new Vector2(offset, 0);
                threshold.color = new Color(tint.r, tint.g, tint.b,
                    Mathf.SmoothStep(0, .87f, (elapsed - 1.15f) / .6f) * (1 - opening * .34f));
                yield return null;
            }
            skip.interactable = false;
            summon = null;
            BuildResults(false);
        }

        public void ShowAllResults()
        {
            if (draws == null) return;
            if (summon != null) StopCoroutine(summon);
            summon = null;
            BuildResults(true);
        }

        void BuildResults(bool all)
        {
            if (cinematic) { cinematic.gameObject.SetActive(false); Destroy(cinematic.gameObject); }
            cinematic = null;
            if (results) { results.gameObject.SetActive(false); Destroy(results.gameObject); }
            var board = Box(container, "召喚結果", 0, 0, 1, 1, Ink);
            board.raycastTarget = true;
            results = board.rectTransform;
            var strongest = draws.OrderByDescending(d => d.card.Tier).First().card;
            var showcase = Box(results, "最上位の召喚", .042f, .671f, .958f, .952f, Tier(strongest.rarity)).rectTransform;
            Inset(Art(showcase, "召喚結果イラスト", 0, 0, 1, 1, all ? Portrait(strongest) : LoadArt("Gates/" + GateKeys[gate])).rectTransform, 1.5f);
            Art(showcase, "陰影", 0, 0, 1, 1, Resources.Load<Texture2D>("Comparison/Shell/shade"), false);
            Label(titleFont, showcase, all ? "召喚結果" : "カード解放", .055f, .135f, .934f, .407f, 28, Ivory, TextAnchor.MiddleLeft, true);
            if (all) Label(font, showcase, strongest.rarity + "   " + strongest.name, .055f, .040f, .94f, .168f, 18, Tier(strongest.rarity), TextAnchor.MiddleLeft, true);
            summary = Label(font, results, "", .04f, .566f, .96f, .655f, 16, Ivory);

            rewardCards = new CardTile[draws.Length];
            seals = new RectTransform[draws.Length];
            revealed = new bool[draws.Length];
            for (int i = 0; i < draws.Length; i++)
            {
                int col = i % 5, row = i / 5;
                float x = draws.Length == 1 ? .252f : .041f + col * .185f;
                float y = draws.Length == 1 ? .22f : .350f - row * .183f;
                var tile = CardTile.Create(font, results, draws[i].card.name, x, y,
                    x + (draws.Length == 1 ? .496f : .177f), y + (draws.Length == 1 ? .32f : .173f));
                tile.Set(draws[i].card, Portrait(draws[i].card), 0, ResultCaption(i));
                var seal = Box(tile.button.transform, "閉じたカード", 0, 0, 1, 1, Tier(draws[i].card.rarity));
                seal.raycastTarget = !all;
                var inner = Box(seal.transform, "封印", 0, 0, 1, 1, Slab);
                Inset(inner.rectTransform, 2);
                var relief = Art(inner.transform, "門を刻んだ裏面", 0, 0, 1, 1, LoadArt("Gates/" + GateKeys[gate]));
                relief.color = new Color(.56f, .61f, .69f, 1);
                var art = Art(inner.transform, "封印の光", .11f, .26f, .89f, .80f,
                    Resources.Load<Texture2D>("Comparison/Shell/glow"), false);
                string visibleRarity = draws[i].promoted ? draws[i].card.Tier switch { 3 => "GR", 2 => "SR", _ => "BR" }
                    : draws[i].card.rarity;
                seal.color = art.color = Tier(visibleRarity);
                var sealLabel = Box(inner.transform, "封印のレア度枠", .16f, .11f, .84f, .32f, Ink);
                Label(font, sealLabel.transform, visibleRarity, 0, 0, 1, 1, 16, Tier(visibleRarity), bold: true);
                var swipe = seal.gameObject.AddComponent<GachaSwipeInput>();
                swipe.menu = this;
                swipe.index = i;
                seals[i] = seal.rectTransform;
                rewardCards[i] = tile;
                revealed[i] = all;
                seal.gameObject.SetActive(!all);
                int index = i;
                tile.button.onClick.AddListener(() =>
                {
                    if (revealed[index] && !seals[index].GetComponent<Image>().raycastTarget)
                        Detail(draws[index].card, false, false);
                });
                if (!all) StartCoroutine(ReleaseCard(tile.button.GetComponent<RectTransform>(), i));
            }
            UpdateResultsSummary();
            Action(font, results, "ガチャへ戻る", .044f, .048f, .455f, .122f, Slab, Ivory, 16, () => Show(Page.Gacha));
            if (all)
                Action(font, results, draws.Length == 10 ? "もう一度 10連" : "もう一度 1回", .473f, .048f, .956f, .122f, Gold, Ink, 17,
                    () => BeginSummon(draws.Length));
            else
                Action(font, results, "結果を見る", .473f, .048f, .956f, .122f, Gold, Ink, 17, ShowAllResults);
        }

        string ResultCaption(int index)
        {
            var result = draws[index];
            return result.unlocked ? "新規" : "+" + result.souls;
        }

        IEnumerator ReleaseCard(RectTransform card, int index)
        {
            var group = card.gameObject.AddComponent<CanvasGroup>();
            group.alpha = 0;
            group.blocksRaycasts = false;
            yield return new WaitForSecondsRealtime(index * .058f);
            if (!card || !card.gameObject.activeInHierarchy) yield break;
            Vector2 origin = new Vector2((2 - index % 5) * 69, 86 + index / 5 * 94);
            for (float t = 0; t < .73f; t += Time.unscaledDeltaTime)
            {
                if (!card || !card.gameObject.activeInHierarchy) yield break;
                float p = Mathf.SmoothStep(0, 1, t / .73f);
                card.anchoredPosition = origin * (1 - p) + Vector2.up * (Mathf.Sin(p * Mathf.PI) * 38);
                card.localRotation = Quaternion.Euler(0, 0, Mathf.Lerp(index % 2 == 0 ? -360 : 360, 0, p));
                card.localScale = Vector3.one * Mathf.Lerp(.35f, 1, p);
                group.alpha = Mathf.Clamp01(p * 4);
                yield return null;
            }
            card.anchoredPosition = Vector2.zero;
            card.localRotation = Quaternion.identity;
            card.localScale = Vector3.one;
            group.alpha = 1;
            group.blocksRaycasts = true;
        }

        public void RevealAt(Vector2 screenPoint)
        {
            if (seals == null || !results || !results.gameObject.activeSelf) return;
            for (int i = 0; i < seals.Length; i++)
                if (!revealed[i] && RectTransformUtility.RectangleContainsScreenPoint(seals[i], screenPoint)) RevealReward(i);
        }

        public void RevealReward(int index)
        {
            if (revealed == null || index < 0 || index >= revealed.Length || revealed[index]) return;
            revealed[index] = true;
            RectTransform card = rewardCards[index].button.GetComponent<RectTransform>();
            StartCoroutine(Flip(card, seals[index], rewardCards[index].button.image, draws[index].promoted));
            UpdateResultsSummary();
        }

        IEnumerator Flip(RectTransform card, RectTransform cover, Image border, bool promoted)
        {
            float duration = promoted ? .69f : .42f;
            var color = border.color;
            var mask = cover.gameObject.AddComponent<CanvasGroup>();
            var coverImage = cover.GetComponent<Image>();
            for (float t = 0; t < duration; t += Time.unscaledDeltaTime)
            {
                if (!card || !cover || !card.gameObject.activeInHierarchy) yield break;
                float p = Mathf.Clamp01(t / duration);
                card.localScale = new Vector3(Mathf.Max(.06f, Mathf.Abs(Mathf.Cos(p * Mathf.PI))), 1 + Mathf.Sin(p * Mathf.PI) * .05f, 1);
                if (p >= .5f)
                {
                    mask.alpha = 0;
                    if (promoted) border.color = Color.Lerp(color, Color.white, Mathf.Sin(p * Mathf.PI) * .86f);
                }
                yield return null;
            }
            card.localScale = Vector3.one;
            mask.alpha = 0;
            mask.blocksRaycasts = false;
            coverImage.raycastTarget = false;
            border.color = color;
        }

        void UpdateResultsSummary()
        {
            int open = revealed.Count(value => value);
            summary.text = open == draws.Length
                ? $"新規 {draws.Count(d => d.unlocked)}枚   昇格 {draws.Count(d => d.promoted)}枚   ソウル +{draws.Sum(d => d.souls)}"
                : $"{open} / {draws.Length} 枚解放  ・  タップまたはスワイプ";
        }
    }

    public sealed class GachaSwipeInput : MonoBehaviour, IPointerDownHandler, IBeginDragHandler, IDragHandler
    {
        internal ProgressionMenu menu;
        internal int index;
        public void OnPointerDown(PointerEventData eventData) => menu.RevealReward(index);
        public void OnBeginDrag(PointerEventData eventData) => menu.RevealAt(eventData.position);
        public void OnDrag(PointerEventData eventData) => menu.RevealAt(eventData.position);
    }
}
