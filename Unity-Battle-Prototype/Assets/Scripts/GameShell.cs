using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace Oujou.Comparison
{
    public sealed class GameShell : MonoBehaviour
    {
        public RectTransform safeFrame, arenaBoard;
        public GameObject titleScreen, homeScreen, battleScreen, battleWorld;
        public ArenaView arena;
        public Button startButton, playButton, pauseButton, homeButton, rematchButton;
        public Button[] previewCards, handCards;
        public Text detailName, detailStats, matchClock, battleHint, pauseLabel, countdownText, resultText;
        public RectTransform orbFlash;
        public RectTransform titleLight;
        public RawImage titleArt, orbGlow, flashGlow, dragCard;
        public RectTransform[] lightSpecks;
        public CanvasGroup transition;
        public GameObject countdownPanel, resultPanel;

        readonly Dictionary<int, HealthBar> health = new Dictionary<int, HealthBar>();
        readonly List<int> expired = new List<int>();
        readonly Vector3[] boardCorners = new Vector3[4];
        FighterSpec[] cards;
        Texture2D[] cardArt;
        Font uiFont, titleFont;
        Coroutine countdown;
        Rect lastSafe = new Rect(-1, -1, 0, 0);
        Vector2Int lastSize;
        bool entering;
        float titleAge;
        int previewIndex;

        sealed class HealthBar
        {
            public RectTransform root;
            public Image fill;
            public bool Seen;
        }

        void Awake()
        {
            if (Application.isMobilePlatform) Screen.orientation = ScreenOrientation.Portrait;
            Application.targetFrameRate = 60;
            QualitySettings.vSyncCount = 0;
            cards = JsonUtility.FromJson<FighterCatalog>(
                Resources.Load<TextAsset>("Comparison/characters").text).characters;
            cardArt = Array.ConvertAll(cards, card => Resources.Load<Texture2D>("Comparison/Cards/" + card.key));
            uiFont = Font.CreateDynamicFontFromOSFont(new[]
                { "Yu Gothic UI", "Meiryo", "Hiragino Sans", "Noto Sans CJK JP", "sans-serif" }, 18);
            titleFont = Font.CreateDynamicFontFromOSFont(new[]
                { "Yu Mincho", "Hiragino Mincho ProN", "Noto Serif CJK JP", "serif" }, 26);
            foreach (var label in GetComponentsInChildren<Text>(true))
                label.font = label.gameObject.name == "王城決戦" && titleFont ? titleFont : uiFont;

            startButton.onClick.AddListener(StartGame);
            playButton.onClick.AddListener(OpenBattle);
            pauseButton.onClick.AddListener(TogglePause);
            homeButton.onClick.AddListener(ShowHome);
            rematchButton.onClick.AddListener(OpenBattle);
            for (int i = 0; i < cards.Length; i++)
            {
                int index = i;
                previewCards[i].onClick.AddListener(() => Preview(index));
                handCards[i].onClick.AddListener(() => Select(index));
            }
            FitSafeFrame();
        }

        void Start()
        {
            EventSystem.current.SetSelectedGameObject(startButton.gameObject);

            var args = Environment.GetCommandLineArgs();
            int smoke = Array.IndexOf(args, "--unity-smoke");
            if (smoke >= 0 && smoke + 1 < args.Length) StartCoroutine(VerifyFlow(args[smoke + 1]));
        }

        void Update()
        {
            FitSafeFrame();
            if (titleScreen.activeSelf) AnimateTitle();
            if (battleScreen.activeSelf) RefreshBattle();
        }

        void FitSafeFrame()
        {
            var size = new Vector2Int(Screen.width, Screen.height);
            Rect inset = Screen.safeArea;
            if (lastSize == size && lastSafe == inset) return;
            lastSize = size;
            lastSafe = inset;
            float width = Mathf.Min(inset.width, inset.height * .55f);
            float left = inset.center.x - width * .5f;
            safeFrame.anchorMin = new Vector2(left / size.x, inset.yMin / size.y);
            safeFrame.anchorMax = new Vector2((left + width) / size.x, inset.yMax / size.y);
            safeFrame.offsetMin = safeFrame.offsetMax = Vector2.zero;
        }

        void AnimateTitle()
        {
            titleAge += Time.unscaledDeltaTime;
            Rect crop = titleArt.uvRect;
            Vector2 sourceLight = new Vector2(.643f, .511f);
            Vector2 light = (sourceLight - crop.min) / crop.size;
            titleLight.anchorMin = titleLight.anchorMax = light;
            float breathing = (Mathf.Sin(titleAge * 1.7f) + 1) * .5f;
            orbGlow.color = new Color(.40f, .72f, 1f, Mathf.Lerp(.30f, .61f, breathing));
            orbGlow.rectTransform.localScale = Vector3.one * Mathf.Lerp(.95f, 1.13f, breathing);
            for (int i = 0; i < lightSpecks.Length; i++)
            {
                float phase = Mathf.Repeat(titleAge * (.37f + .015f * i) + i * .137f, 1);
                float angle = i * 2.398f + phase * .32f;
                float radius = (1 - phase) * (43 + i * 1.4f);
                var spark = lightSpecks[i];
                spark.anchoredPosition = new Vector2(Mathf.Cos(angle), Mathf.Sin(angle) * .8f) * radius;
                spark.GetComponent<CanvasGroup>().alpha = Mathf.Sin(Mathf.PI * phase) * .86f;
            }
        }

        void StartGame()
        {
            if (!entering && titleScreen.activeSelf) StartCoroutine(RevealHome());
        }

        IEnumerator RevealHome()
        {
            entering = true;
            // The light expands from the orb before the screen changes.
            for (float t = 0; t < .46f; t += Time.unscaledDeltaTime)
            {
                float progress = t / .46f;
                orbFlash.localScale = Vector3.one * Mathf.Lerp(.6f, 13, Mathf.SmoothStep(0, 1, progress));
                flashGlow.color = new Color(.67f, .87f, 1, progress * .87f);
                yield return null;
            }
            transition.alpha = .83f;
            ShowHome();
            for (float t = 0; t < .28f; t += Time.unscaledDeltaTime)
            {
                transition.alpha = .83f * (1 - Mathf.Clamp01(t / .28f));
                yield return null;
            }
            transition.alpha = 0;
            entering = false;
        }

        void ShowHome()
        {
            if (countdown != null) StopCoroutine(countdown);
            countdown = null;
            dragCard.gameObject.SetActive(false);
            battleWorld.SetActive(false);
            battleScreen.SetActive(false);
            titleScreen.SetActive(false);
            homeScreen.SetActive(true);
            Preview(previewIndex);
            EventSystem.current.SetSelectedGameObject(playButton.gameObject);
        }

        void Preview(int index)
        {
            previewIndex = index;
            var card = cards[index];
            detailName.text = card.name;
            detailStats.text = $"HP {card.hp:0}       攻撃 {card.damage:0}       射程 {card.range:0}";
            for (int i = 0; i < previewCards.Length; i++)
                previewCards[i].image.color = i == index ? Selected : Frame;
        }

        void OpenBattle()
        {
            if (countdown != null) StopCoroutine(countdown);
            titleScreen.SetActive(false);
            homeScreen.SetActive(false);
            battleScreen.SetActive(true);
            battleWorld.SetActive(true);
            resultPanel.SetActive(false);
            arena.BeginManualMatch();
            arena.SetPaused(true);
            pauseButton.interactable = false;
            countdown = StartCoroutine(CountIn());
            EventSystem.current.SetSelectedGameObject(null);
        }

        IEnumerator CountIn()
        {
            countdownPanel.SetActive(true);
            for (int seconds = 3; seconds > 0; seconds--)
            {
                countdownText.text = $"AI守備隊\n{seconds}";
                yield return new WaitForSecondsRealtime(1f);
            }
            countdownPanel.SetActive(false);
            pauseButton.interactable = true;
            arena.SetPaused(false);
            countdown = null;
        }

        void TogglePause()
        {
            if (countdown == null && arena.Match.Winner < 0) arena.SetPaused(!arena.IsPaused);
        }

        public void Select(int card)
        {
            if (countdown != null || arena.IsPaused || arena.Match.Winner >= 0) return;
            arena.SelectCard(arena.SelectedCard == card ? -1 : card);
        }

        public void SelectForDrag(int card, Vector2 position)
        {
            if (countdown != null || arena.IsPaused || arena.Match.Winner >= 0) return;
            arena.SelectCard(card);
            dragCard.texture = cardArt[card];
            dragCard.gameObject.SetActive(true);
            UpdateDrag(position);
        }

        public void UpdateDrag(Vector2 pointer)
        {
            if (!dragCard.gameObject.activeSelf) return;
            dragCard.rectTransform.position = pointer + Vector2.up * 36;
            bool valid = arena.IsDeploymentPoint(arena.SelectedCard, pointer);
            dragCard.color = valid ? new Color(1, 1, 1, .88f) : new Color(1, .60f, .55f, .60f);
        }

        public void EndDrag(Vector2 pointer)
        {
            bool dragging = dragCard.gameObject.activeSelf;
            dragCard.gameObject.SetActive(false);
            if (dragging) PlaceAt(pointer);
        }

        public void PlaceAt(Vector2 screenPoint)
        {
            if (arena.SelectedCard >= 0) arena.TryDeploy(arena.SelectedCard, screenPoint);
        }

        static readonly Color32 Frame = new Color32(68, 80, 99, 255);
        static readonly Color32 Selected = new Color32(209, 172, 110, 255);

        void RefreshBattle()
        {
            var match = arena.Match;
            if (match == null) return;
            int seconds = (int)match.Elapsed;
            matchClock.text = $"{seconds / 60:00}:{seconds % 60:00}";
            pauseLabel.text = arena.IsPaused && countdown == null ? "再開" : "一時停止";
            string hint = arena.SelectedCard >= 0 ? cards[arena.SelectedCard].name + "を自陣に配置" : "カードを自陣にドラッグ、またはタップで配置";
            battleHint.text = countdown != null ? "対戦準備中" : arena.IsPaused ? "一時停止中" : hint;
            for (int i = 0; i < handCards.Length; i++)
                handCards[i].image.color = i == arena.SelectedCard ? Selected : Frame;
            UpdateHealth(match);
            if (match.Winner < 0 || resultPanel.activeSelf) return;
            resultText.text = match.Winner == 0 ? "勝利" : "敗北";
            resultPanel.SetActive(true);
            EventSystem.current.SetSelectedGameObject(rematchButton.gameObject);
        }

        void UpdateHealth(Arena match)
        {
            foreach (var bar in health.Values) bar.Seen = false;
            foreach (var actor in match.Actors)
            {
                if (!actor.Alive) continue;
                if (!health.TryGetValue(actor.Id, out var bar))
                {
                    bar = CreateHealthBar(actor);
                    health.Add(actor.Id, bar);
                }
                bar.Seen = true;
                Vector2 anchor = new Vector2(actor.Position.X / Arena.Width, 1 - actor.Position.Y / Arena.Height);
                bar.root.anchorMin = bar.root.anchorMax = anchor;
                bar.root.anchoredPosition = new Vector2(0, -5);
                bar.fill.rectTransform.anchorMax = new Vector2(actor.HP / actor.MaxHP, 1);
            }
            expired.Clear();
            foreach (var pair in health) if (!pair.Value.Seen) expired.Add(pair.Key);
            foreach (int id in expired)
            {
                Destroy(health[id].root.gameObject);
                health.Remove(id);
            }
        }

        HealthBar CreateHealthBar(Arena.Actor actor)
        {
            var root = new GameObject("HP", typeof(RectTransform), typeof(Image)).GetComponent<RectTransform>();
            root.SetParent(arenaBoard, false);
            root.sizeDelta = actor.Fort ? new Vector2(31, 4) : new Vector2(14, 3);
            var backdrop = root.GetComponent<Image>();
            backdrop.color = new Color32(7, 12, 20, 240);
            backdrop.raycastTarget = false;
            var fill = new GameObject("残りHP", typeof(RectTransform), typeof(Image)).GetComponent<Image>();
            fill.transform.SetParent(root, false);
            fill.color = actor.Team == 0 ? new Color32(104, 219, 221, 255) : new Color32(239, 123, 104, 255);
            fill.raycastTarget = false;
            fill.rectTransform.anchorMin = Vector2.zero;
            fill.rectTransform.anchorMax = Vector2.one;
            fill.rectTransform.offsetMin = Vector2.one;
            fill.rectTransform.offsetMax = -Vector2.one;
            return new HealthBar { root = root, fill = fill };
        }

        IEnumerator VerifyFlow(string folder)
        {
            Directory.CreateDirectory(folder);
            yield return new WaitForSecondsRealtime(.35f);
            yield return Capture(folder, "01-title");
            startButton.onClick.Invoke();
            yield return new WaitForSecondsRealtime(.95f);
            if (!homeScreen.activeSelf) { Fail(folder, "Title did not reach Home"); yield break; }
            previewCards[1].onClick.Invoke();
            if (detailName.text != cards[1].name) { Fail(folder, "Card details did not update"); yield break; }
            yield return Capture(folder, "02-home");
            playButton.onClick.Invoke();
            yield return new WaitForSecondsRealtime(.2f);
            if (!countdownPanel.activeSelf) { Fail(folder, "Match countdown missing"); yield break; }
            yield return Capture(folder, "03-countdown");
            yield return new WaitForSecondsRealtime(3.0f);

            var pointer = new PointerEventData(EventSystem.current);
            arenaBoard.GetWorldCorners(boardCorners);
            Vector3 span = boardCorners[2] - boardCorners[0];
            Vector2 ally = boardCorners[0] + new Vector3(span.x * .37f, span.y * .30f);
            Vector2 allyRight = boardCorners[0] + new Vector3(span.x * .73f, span.y * .32f);
            Vector2 enemy = boardCorners[0] + new Vector3(span.x * .37f, span.y * .75f);
            handCards[0].onClick.Invoke();
            pointer.position = enemy;
            ExecuteEvents.Execute(arenaBoard.gameObject, pointer, ExecuteEvents.pointerClickHandler);
            if (arena.ManualDeployments != 0) { Fail(folder, "Enemy deployment was accepted"); yield break; }
            pointer.position = ally;
            ExecuteEvents.Execute(arenaBoard.gameObject, pointer, ExecuteEvents.pointerClickHandler);
            pointer.position = allyRight;
            ExecuteEvents.Execute(handCards[1].gameObject, pointer, ExecuteEvents.beginDragHandler);
            ExecuteEvents.Execute(handCards[1].gameObject, pointer, ExecuteEvents.endDragHandler);
            if (arena.ManualDeployments != 2) { Fail(folder, "Tap and drag deployment were not both registered"); yield break; }

            yield return new WaitForSecondsRealtime(9f);
            if (arena.Match.Hits < 1) { Fail(folder, "No hits in the live AI match"); yield break; }
            int hits = arena.Match.Hits;
            yield return Capture(folder, "04-battle");
            pauseButton.onClick.Invoke();
            float elapsed = arena.Match.Elapsed;
            yield return new WaitForSecondsRealtime(.2f);
            if (arena.Match.Elapsed != elapsed) { Fail(folder, "Pause did not stop the match"); yield break; }
            pauseButton.onClick.Invoke();
            homeButton.onClick.Invoke();
            if (!homeScreen.activeSelf || battleWorld.activeSelf) { Fail(folder, "Battle did not return to Home"); yield break; }
            File.WriteAllText(Path.Combine(folder, "result.json"),
                $"{{\"title\":true,\"home\":true,\"countdown\":true,\"tap\":true,\"drag\":true,\"enemySideRejected\":true,\"hits\":{hits},\"pause\":true,\"returnToHome\":true,\"width\":{Screen.width},\"height\":{Screen.height}}}");
            Application.Quit(0);
        }

        static IEnumerator Capture(string folder, string name)
        {
            yield return new WaitForEndOfFrame();
            var screenshot = ScreenCapture.CaptureScreenshotAsTexture();
            File.WriteAllBytes(Path.Combine(folder, name + ".jpg"), screenshot.EncodeToJPG(93));
            Destroy(screenshot);
        }

        static void Fail(string folder, string message)
        {
            File.WriteAllText(Path.Combine(folder, "smoke-failure.txt"), message);
            Debug.LogError(message);
            Application.Quit(1);
        }

        void OnApplicationQuit()
        {
            foreach (var label in GetComponentsInChildren<Text>(true)) label.font = null;
            if (uiFont) DestroyImmediate(uiFont);
            if (titleFont) DestroyImmediate(titleFont);
        }
    }
}
