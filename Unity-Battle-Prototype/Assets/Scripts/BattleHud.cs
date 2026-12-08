using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;
using static Oujou.Comparison.MenuWidgets;

namespace Oujou.Comparison
{
    public sealed partial class GameShell
    {
        RectTransform deployment, targetRing, leaveOverlay, leftRail, rightRail;
        Image deploymentBorder;
        RawImage ringArt;
        Text leaveHeading, allyForts, enemyForts, resultReason, alliedResult, enemyResult;
        Text resultClock, alliedCore, enemyCore;
        Image resultFrame;
        RawImage resultArt;
        CanvasGroup resultEntrance;
        Text earlyMatchGuide;
        Button resumeButton;
        float hintUntil;
        string placementHint;
        Color placementTint;
        readonly List<Vector2> occupiedHealth = new List<Vector2>();

        void BuildBattleFeedback(Transform root)
        {
            var railTexture = Resources.Load<Texture2D>("Comparison/board");
            var left = Art(arenaBoard, "左の盤面枠", 0, 0, 0, 1, railTexture);
            var right = Art(arenaBoard, "右の盤面枠", 1, 0, 1, 1, railTexture);
            leftRail = left.rectTransform;
            rightRail = right.rectTransform;
            left.color = right.color = new Color(.37f, .41f, .51f, .7f);
            Box(leftRail, "盤面の縁", .96f, 0, 1, 1, new Color(.62f, .50f, .34f, .68f));
            Box(rightRail, "盤面の縁", 0, 0, .04f, 1, new Color(.62f, .50f, .34f, .68f));
            Box(root, "手札の台座", .023f, .008f, .977f, .199f, new Color32(27, 35, 48, 245)).transform.SetAsFirstSibling();
            Box(root, "配置案内の背景", .033f, .192f, .967f, .224f, Ink).transform.SetSiblingIndex(battleHint.transform.GetSiblingIndex());
            battleHint.rectTransform.anchorMax = new Vector2(.96f, .224f);
            battleHint.fontSize = 14;
            battleHint.resizeTextForBestFit = true;
            battleHint.resizeTextMinSize = 10;
            battleHint.resizeTextMaxSize = 14;
            battleHint.verticalOverflow = VerticalWrapMode.Overflow;
            deploymentBorder = Box(arenaBoard, "配置できる範囲", 0, 0, 1, 1, new Color(.24f, .88f, .79f, .13f));
            deployment = deploymentBorder.rectTransform;
            Box(deployment, "範囲の上端", 0, .985f, 1, 1, WithOpacity(Mint, .7f));
            Box(deployment, "範囲の下端", 0, 0, 1, .013f, WithOpacity(Mint, .6f));
            Box(deployment, "範囲の左端", 0, 0, .008f, 1, WithOpacity(Mint, .60f));
            Box(deployment, "範囲の右端", .992f, 0, 1, 1, WithOpacity(Mint, .60f));
            Label(uiFont, deployment, "配置可能", .027f, .817f, .40f, .96f, 14, Mint, TextAnchor.MiddleLeft);
            ringArt = Art(arenaBoard, "配置先・効果範囲", .5f, .5f, .5f, .5f, MakeTargetTexture(), false);
            targetRing = ringArt.rectTransform;

            var allyTag = Box(arenaBoard, "自陣の残り砦", .014f, .088f, .257f, .135f, new Color32(8, 31, 40, 235));
            allyForts = Label(uiFont, allyTag.transform, "", 0, 0, 1, 1, 13, Mint);
            var enemyTag = Box(arenaBoard, "敵陣の残り砦", .743f, .94f, .986f, .987f, new Color32(53, 23, 24, 233));
            enemyForts = Label(uiFont, enemyTag.transform, "", 0, 0, 1, 1, 13, Copper);

            var count = (RectTransform)countdownPanel.transform;
            count.anchorMin = new Vector2(.13f, .376f);
            count.anchorMax = new Vector2(.87f, .668f);
            var countBand = Box(count, "対戦相手情報", .031f, .575f, .969f, .98f, Slab);
            Label(uiFont, countBand.transform, "対戦相手　AI守備隊", .04f, .54f, .96f, .96f, 19, Ivory, bold: true);
            Label(uiFont, countBand.transform, "剣士・弓兵・鉄壁の巨兵", .025f, .10f, .975f, .55f, 15, Copper);
            countdownText.rectTransform.anchorMin = new Vector2(.15f, .118f);
            countdownText.rectTransform.anchorMax = new Vector2(.85f, .579f);
            countdownText.fontSize = 54;
            countdownText.resizeTextMaxSize = 54;
            countdownText.resizeTextMinSize = 30;
            countdownText.fontStyle = FontStyle.Normal;
            Label(uiFont, count, "まもなく対戦開始", .04f, .023f, .96f, .175f, 15, Muted);

            resultPanel.SetActive(false);
            var mask = Box(root, "対戦結果", 0, 0, 1, 1, new Color(0, 0, 0, .77f));
            mask.raycastTarget = true;
            resultPanel = mask.gameObject;
            resultFrame = Box(mask.transform, "決着の額縁", .045f, .171f, .955f, .845f, Gold);
            var frame = resultFrame.rectTransform;
            resultEntrance = frame.gameObject.AddComponent<CanvasGroup>();
            var face = Box(frame, "戦績", 0, 0, 1, 1, Slab);
            Inset(face.rectTransform, 2);
            resultArt = Art(face.transform, "決着のイラスト", 0, .487f, 1, 1, null);
            Art(face.transform, "陰影", 0, .482f, 1, 1, Resources.Load<Texture2D>("Comparison/Shell/shade"), false);
            Box(face.transform, "結果の文字背景", 0, .487f, 1, .686f, new Color32(8, 15, 26, 176));
            resultText = Label(titleFont, face.transform, "", .055f, .617f, .938f, .815f, 51, Gold, TextAnchor.MiddleLeft, true);
            resultReason = Label(uiFont, face.transform, "", .06f, .518f, .94f, .617f, 17, Ivory, TextAnchor.MiddleLeft);
            Label(uiFont, face.transform, "落とした拠点", .054f, .427f, .56f, .484f, 15, Muted, TextAnchor.MiddleLeft);
            resultClock = Label(uiFont, face.transform, "", .58f, .427f, .946f, .484f, 14, Muted, TextAnchor.MiddleRight);
            var allies = Box(face.transform, "あなたの戦績", .054f, .184f, .483f, .42f, new Color32(19, 52, 64, 255));
            var enemies = Box(face.transform, "AI守備隊の戦績", .517f, .184f, .946f, .42f, new Color32(64, 30, 30, 255));
            Label(uiFont, allies.transform, "あなた", 0, .64f, 1, .971f, 16, Mint);
            Label(uiFont, enemies.transform, "AI守備隊", 0, .64f, 1, .971f, 16, Copper);
            alliedResult = Label(uiFont, allies.transform, "", 0, .224f, 1, .663f, 28, Ivory);
            enemyResult = Label(uiFont, enemies.transform, "", 0, .224f, 1, .663f, 28, Ivory);
            alliedCore = Label(uiFont, allies.transform, "", 0, .026f, 1, .248f, 13, Muted);
            enemyCore = Label(uiFont, enemies.transform, "", 0, .026f, 1, .248f, 13, Muted);
            Action(uiFont, face.transform, "ホームへ", .054f, .039f, .483f, .153f, Line, Ivory, 17, ShowHome);
            rematchButton = Action(uiFont, face.transform, "もう一度", .517f, .039f, .946f, .153f, Gold, Ink, 18, OpenBattle);
            resultPanel.SetActive(false);

            var pauseMask = Box(root, "中断の確認", 0, 0, 1, 1, new Color(0, 0, 0, .76f));
            pauseMask.raycastTarget = true;
            leaveOverlay = pauseMask.rectTransform;
            var pauseBody = Box(leaveOverlay, "一時停止の案内", .075f, .315f, .925f, .690f, Slab).rectTransform;
            leaveHeading = Label(titleFont, pauseBody, "", .055f, .70f, .945f, .957f, 27, Ivory, bold: true);
            earlyMatchGuide = Label(uiFont, pauseBody, "", .09f, .45f, .91f, .70f, 17, Muted);
            resumeButton = Action(uiFont, pauseBody, "対戦に戻る", .07f, .204f, .93f, .40f, Gold, Ink, 19, ResumeMatch);
            Action(uiFont, pauseBody, "終了してホームへ", .07f, .044f, .93f, .184f, Line, Ivory, 15, ShowHome);
            ClearBattleFeedback();
        }

        void ClearBattleFeedback()
        {
            hintUntil = 0;
            deployment.gameObject.SetActive(false);
            targetRing.gameObject.SetActive(false);
            leaveOverlay.gameObject.SetActive(false);
        }

        void RequestLeave()
        {
            if (arena.Match.Winner >= 0) { ShowHome(); return; }
            ShowPause(true);
        }

        void ShowPause(bool leaving)
        {
            arena.SetPaused(true);
            dragCard.gameObject.SetActive(false);
            targetRing.gameObject.SetActive(false);
            leaveHeading.text = leaving ? "対戦を終了しますか？" : "一時停止";
            earlyMatchGuide.text = leaving ? "今回の対戦はここで終了します。" : "戦闘と残り時間を停止しています。";
            leaveOverlay.SetAsLastSibling();
            leaveOverlay.gameObject.SetActive(true);
            EventSystem.current.SetSelectedGameObject(resumeButton.gameObject);
        }

        void ResumeMatch()
        {
            leaveOverlay.gameObject.SetActive(false);
            arena.SetPaused(countdown != null);
        }

        void PresentResult(Arena match)
        {
            if (leaveOverlay.gameObject.activeSelf) leaveOverlay.gameObject.SetActive(false);
            dragCard.gameObject.SetActive(false);
            bool won = match.Winner == 0, draw = match.Winner == 2;
            resultText.text = won ? "勝利" : draw ? "引き分け" : "敗北";
            resultText.color = won ? Gold : draw ? Ivory : Copper;
            resultFrame.color = won ? Gold : draw ? Line : Copper;
            resultArt.texture = Resources.Load<Texture2D>("Comparison/" + (won ? "Shell/home" : draw ? "Deck/Gates/royal" : "Deck/Gates/ember"));
            resultArt.GetComponent<CanvasArt>().Render();
            bool coreDestroyed = false;
            int us = 0, them = 0, ourCore = 0, theirCore = 0;
            foreach (Arena.Actor actor in match.Actors)
            {
                if (actor.Core)
                {
                    coreDestroyed |= !actor.Alive;
                    int hp = Mathf.CeilToInt(100 * actor.HP / actor.MaxHP);
                    if (actor.Team == 0) ourCore = hp;
                    else theirCore = hp;
                }
                if (!actor.Fort || actor.Alive) continue;
                if (actor.Team == 1) us++;
                else them++;
            }
            resultReason.text = coreDestroyed ? (won ? "敵の本陣を落としました" : "自陣の本陣が陥落しました") :
                (draw ? "延長戦を終えて同点" : "時間切れ　拠点の戦績で決着");
            int seconds = Mathf.FloorToInt(match.Elapsed);
            resultClock.text = $"対戦時間 {seconds / 60}:{seconds % 60:00}";
            alliedResult.text = us.ToString();
            enemyResult.text = them.ToString();
            alliedCore.text = $"本陣HP {ourCore}%";
            enemyCore.text = $"本陣HP {theirCore}%";
            resultPanel.transform.SetAsLastSibling();
            resultPanel.SetActive(true);
            StartCoroutine(RevealResult());
        }

        IEnumerator RevealResult()
        {
            for (float age = 0; age < .27f && resultPanel.activeInHierarchy; age += Time.unscaledDeltaTime)
            {
                float p = Mathf.SmoothStep(0, 1, age / .27f);
                resultEntrance.alpha = p;
                resultFrame.rectTransform.anchoredPosition = Vector2.down * (16 * (1 - p));
                yield return null;
            }
            resultEntrance.alpha = 1;
            resultFrame.rectTransform.anchoredPosition = Vector2.zero;
        }
        void RefreshBattleFeedback(Arena match)
        {
            float gutter = Mathf.Clamp((safeFrame.rect.width - arenaBoard.rect.width) * .5f - 5, 0, 32);
            leftRail.offsetMin = new Vector2(-gutter, 0);
            leftRail.offsetMax = Vector2.zero;
            rightRail.offsetMin = Vector2.zero;
            rightRail.offsetMax = new Vector2(gutter, 0);
            int allied = 0, enemy = 0;
            foreach (Arena.Actor actor in match.Actors)
                if (actor.Fort && !actor.Core && actor.Alive)
                {
                    if (actor.Team == 0) allied++;
                    else enemy++;
                }
            allyForts.text = "自陣　砦 " + allied + "/2";
            enemyForts.text = "敵陣　砦 " + enemy + "/2";
            bool ready = !arena.IsPaused && match.Winner < 0 && arena.SelectedCard >= 0 &&
                BlockingReason(match, arena.SelectedCard) == null;
            deployment.gameObject.SetActive(ready);
            if (!ready)
            {
                targetRing.gameObject.SetActive(false);
                return;
            }
            bool spell = SelectedSpell() != null;
            deployment.anchorMin = spell ? new Vector2(.002f, .002f) :
                new Vector2(Arena.PlacementInset / Arena.Width, Arena.EndInset / Arena.Height);
            deployment.anchorMax = spell ? new Vector2(.998f, .998f) :
                new Vector2(1 - Arena.PlacementInset / Arena.Width, 1 - (Arena.Mid + Arena.RiverInset) / Arena.Height);
            deploymentBorder.color = WithOpacity(Mint, spell ? .055f : .15f);
        }

        SpellSpec SelectedSpell()
        {
            int slot = arena.SelectedCard;
            return slot < 0 ? null : slot == Arena.HandSize ? profile.ActiveLord.spell : HandCard(slot).spell;
        }

        string BlockingReason(Arena match, int slot)
        {
            if (slot == Arena.HandSize && match.LordRemaining > 0)
                return "ロード再使用まで " + Mathf.CeilToInt(match.LordRemaining) + " 秒";
            float missing = HandCard(slot).cost - match.Mana;
            return missing <= 0 ? null : "マナ不足　あと " + Mathf.CeilToInt(missing);
        }

        void ShowPlacementHint(string copy, Color tint, float seconds)
        {
            hintUntil = Time.unscaledTime + seconds;
            placementHint = copy;
            placementTint = tint;
        }

        void GuidePointer(Vector2 position, bool valid)
        {
            RectTransformUtility.ScreenPointToLocalPointInRectangle(arenaBoard, position, null, out Vector2 local);
            bool inField = arenaBoard.rect.Contains(local);
            targetRing.gameObject.SetActive(inField);
            if (!inField) return;
            targetRing.anchoredPosition = local - arenaBoard.rect.center;
            var spell = SelectedSpell();
            float radius = spell == null ? 19 : spell.radius;
            targetRing.sizeDelta = 2 * radius * new Vector2(arenaBoard.rect.width / Arena.Width, arenaBoard.rect.height / Arena.Height);
            ringArt.color = valid ? Mint : Copper;
        }

        float HealthOffset(Vector2 anchor, bool fort)
        {
            Vector2 p = Vector2.Scale(anchor, arenaBoard.rect.size);
            if (fort)
            {
                occupiedHealth.Add(p);
                return 0;
            }
            for (int slot = 0; slot < 4; slot++)
            {
                float offset = slot * 7;
                Vector2 option = p + Vector2.up * offset;
                bool blocked = false;
                foreach (Vector2 other in occupiedHealth)
                    if (Mathf.Abs(other.x - option.x) < 20 && Mathf.Abs(other.y - option.y) < 6.8f) { blocked = true; break; }
                if (blocked) continue;
                occupiedHealth.Add(option);
                return offset;
            }
            return 0;
        }

        static Color WithOpacity(Color color, float opacity) => new Color(color.r, color.g, color.b, opacity);

        static Texture2D MakeTargetTexture()
        {
            const int size = 96;
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, false);
            texture.wrapMode = TextureWrapMode.Clamp;
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
                for (int x = 0; x < size; x++)
                {
                    float r = (new Vector2(x + .5f, y + .5f) - Vector2.one * (size * .5f)).magnitude;
                    float band = Mathf.Clamp01(2.5f - Mathf.Abs(r - 44));
                    pixels[y * size + x] = WithOpacity(Color.white, Mathf.Max(band * .88f, r < 44 ? .14f : 0));
                }
            texture.SetPixels(pixels);
            texture.Apply(false, true);
            return texture;
        }
    }
}
