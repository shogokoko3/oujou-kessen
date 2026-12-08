using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace Oujou.Comparison
{
    public sealed partial class GameShell : MonoBehaviour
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
        DeckLibrary library;
        CardProfile profile;
        ProgressionMenu lobby;
        MenuWidgets.CardTile[] battleTiles;
        DeckCard lordTile;
        readonly DeckCard[] visibleHand = new DeckCard[Arena.HandSize + 1];
        RawImage nextArt;
        Text nextName, manaAmount;
        Image manaFill;
        DeckCard visibleNext;
        Font uiFont, titleFont;
        Coroutine countdown;
        Rect lastSafe = new Rect(-1, -1, 0, 0);
        Vector2Int lastSize;
        bool entering;
        float titleAge;

        sealed class HealthBar
        {
            public RectTransform root;
            public Image fill;
            public bool Seen;
        }

        void Awake()
        {
            if (Application.isMobilePlatform && Application.platform != RuntimePlatform.WebGLPlayer)
                Screen.orientation = ScreenOrientation.Portrait;
            Application.targetFrameRate = 60;
            QualitySettings.vSyncCount = 0;
#if (UNITY_WEBGL || UNITY_ANDROID || UNITY_IOS) && !UNITY_EDITOR
            uiFont = Resources.Load<Font>("Comparison/Fonts/OujouSansJP");
            titleFont = Resources.Load<Font>("Comparison/Fonts/OujouSerifJP");
#else
            uiFont = Font.CreateDynamicFontFromOSFont(new[]
                { "Yu Gothic UI", "Meiryo", "Hiragino Sans", "Noto Sans CJK JP", "sans-serif" }, 18);
            titleFont = Font.CreateDynamicFontFromOSFont(new[]
                { "Yu Mincho", "Hiragino Mincho ProN", "Noto Serif CJK JP", "serif" }, 26);
#endif
            foreach (var label in GetComponentsInChildren<Text>(true))
                label.font = label.gameObject.name == "王城決戦" && titleFont ? titleFont : uiFont;

            startButton.onClick.AddListener(StartGame);
            pauseButton.onClick.AddListener(TogglePause);
            homeButton.onClick.AddListener(RequestLeave);
            library = DeckLibrary.Load();
            string key = "oujou.unity.collection.v1";
#if !UNITY_WEBGL || UNITY_EDITOR
            if (Array.IndexOf(Environment.GetCommandLineArgs(), "--unity-smoke") >= 0)
                key += ".smoke." + Guid.NewGuid().ToString("N");
#endif
            profile = new CardProfile(library, key);
            lobby = ProgressionMenu.OpenOn(this, safeFrame, library, profile, uiFont, titleFont);
            BuildBattleHand();
            FitSafeFrame();
        }

        void Start()
        {
            EventSystem.current.SetSelectedGameObject(startButton.gameObject);

#if !UNITY_WEBGL || UNITY_EDITOR
            var args = Environment.GetCommandLineArgs();
            int review = Array.IndexOf(args, "--card-audit");
            if (review >= 0 && review + 1 < args.Length)
            {
                StartCoroutine(ReviewCards(args[review + 1], review + 2 < args.Length ? args[review + 2] : "all"));
                return;
            }
            int smoke = Array.IndexOf(args, "--unity-smoke");
            if (smoke >= 0 && smoke + 1 < args.Length) StartCoroutine(VerifyFlow(args[smoke + 1]));
#endif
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
            homeScreen.SetActive(false);
            lobby.Show(ProgressionMenu.Page.Home);
            EventSystem.current.SetSelectedGameObject(lobby.PlayButton.gameObject);
        }

        void BuildBattleHand()
        {
            foreach (Button legacy in handCards) legacy.gameObject.SetActive(false);
            var root = battleScreen.transform;
            handCards = new Button[Arena.HandSize + 1];
            battleTiles = new MenuWidgets.CardTile[handCards.Length];
            for (int i = 0; i < handCards.Length; i++)
            {
                int index = i;
                float x = .033f + .19f * i;
                var tile = MenuWidgets.CardTile.Create(uiFont, root, "手札 " + (i + 1), x, .071f, x + .174f, .193f, false);
                battleTiles[i] = tile;
                handCards[i] = tile.button;
                tile.button.onClick.AddListener(() => Select(index));
                var drag = tile.button.gameObject.AddComponent<CardPlacementInput>();
                drag.shell = this;
                drag.card = i;
            }
            battleHint.rectTransform.anchorMin = new Vector2(.04f, .193f);
            battleHint.rectTransform.anchorMax = new Vector2(.96f, .22f);
            battleHint.fontSize = 11;
            battleHint.raycastTarget = false;
            var next = MenuWidgets.Box(root, "次のカード", .033f, .013f, .366f, .058f, MenuWidgets.Slab).transform;
            MenuWidgets.Label(uiFont, next, "次", .03f, 0, .22f, 1, 12, MenuWidgets.Muted);
            nextArt = MenuWidgets.Art(next, "次のカードのイラスト", .235f, .07f, .485f, .93f, null);
            nextName = MenuWidgets.Label(uiFont, next, "", .50f, 0, .99f, 1, 12, MenuWidgets.Ivory);
            var mana = MenuWidgets.Box(root, "マナ残量", .384f, .013f, .967f, .058f, MenuWidgets.Line).transform;
            var track = MenuWidgets.Box(mana, "マナの背景", 0, 0, 1, 1, new Color32(25, 19, 45, 255));
            MenuWidgets.Inset(track.rectTransform, 2);
            manaFill = MenuWidgets.Box(track.transform, "現在のマナ", 0, 0, 0, 1, new Color32(117, 72, 195, 255));
            for (int i = 1; i < 10; i++)
            {
                float x = i * .1f;
                MenuWidgets.Box(track.transform, "目盛", x, 0, x + .004f, 1, new Color32(27, 17, 46, 172));
            }
            manaAmount = MenuWidgets.Label(uiFont, mana, "", 0, 0, 1, 1, 21, MenuWidgets.Ivory, bold: true);
            BuildBattleFeedback(root);
            countdownPanel.transform.SetAsLastSibling();
            resultPanel.transform.SetAsLastSibling();
        }

        public void OpenBattle()
        {
            if (countdown != null) StopCoroutine(countdown);
            titleScreen.SetActive(false);
            homeScreen.SetActive(false);
            lobby.Hide();
            battleScreen.SetActive(true);
            battleWorld.SetActive(true);
            resultPanel.SetActive(false);
            arena.BeginCampaign(library, profile);
            lordTile = new DeckCard
            {
                key = profile.ActiveLord.card, name = "ロード", cost = profile.ActiveLord.cost, rarity = "GR"
            };
            Array.Clear(visibleHand, 0, visibleHand.Length);
            visibleNext = null;
            ClearBattleFeedback();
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
                countdownText.text = seconds.ToString();
                yield return new WaitForSecondsRealtime(1f);
            }
            countdownPanel.SetActive(false);
            pauseButton.interactable = true;
            arena.SetPaused(leaveOverlay.gameObject.activeSelf);
            countdown = null;
        }

        void TogglePause()
        {
            if (countdown != null || arena.Match.Winner >= 0) return;
            if (arena.IsPaused) ResumeMatch();
            else ShowPause(false);
        }

        public void Select(int card)
        {
            if (countdown != null || arena.IsPaused || arena.Match.Winner >= 0) return;
            hintUntil = 0;
            arena.SelectCard(arena.SelectedCard == card ? -1 : card);
        }

        public void SelectForDrag(int card, Vector2 position)
        {
            if (countdown != null || arena.IsPaused || arena.Match.Winner >= 0) return;
            hintUntil = 0;
            arena.SelectCard(card);
            dragCard.texture = lobby.Portrait(HandCard(card));
            dragCard.gameObject.SetActive(true);
            UpdateDrag(position);
        }

        public void UpdateDrag(Vector2 pointer)
        {
            if (!dragCard.gameObject.activeSelf) return;
            dragCard.rectTransform.position = pointer + Vector2.up * 46;
            bool valid = arena.IsDeploymentPoint(arena.SelectedCard, pointer);
            dragCard.color = valid ? new Color(1, 1, 1, .72f) : new Color(1, .60f, .55f, .55f);
            GuidePointer(pointer, valid);
        }

        public void EndDrag(Vector2 pointer)
        {
            bool dragging = dragCard.gameObject.activeSelf;
            dragCard.gameObject.SetActive(false);
            targetRing.gameObject.SetActive(false);
            if (dragging) PlaceAt(pointer);
        }

        public void PlaceAt(Vector2 screenPoint)
        {
            if (arena.SelectedCard < 0 || arena.IsPaused) return;
            string problem = BlockingReason(arena.Match, arena.SelectedCard);
            bool spell = SelectedSpell() != null;
            if (arena.TryDeploy(arena.SelectedCard, screenPoint))
                ShowPlacementHint(spell ? "発動しました" : "出撃しました", MenuWidgets.Mint, .65f);
            else if (problem != null) ShowPlacementHint(problem, MenuWidgets.Copper, 1.4f);
            else ShowPlacementHint(SelectedSpell() == null ? "自陣の色がついた範囲に配置" :
                "盤面内に発動場所を指定", MenuWidgets.Copper, 1.4f);
        }

        DeckCard HandCard(int slot) => slot == Arena.HandSize ? lordTile : arena.Match.InHand(slot);

        void RefreshBattle()
        {
            var match = arena.Match;
            if (match == null) return;
            int seconds = match.TimeRemaining;
            string clock = $"{seconds / 60:00}:{seconds % 60:00}";
            if (matchClock.text != clock) matchClock.text = clock;
            pauseLabel.text = arena.IsPaused && countdown == null ? "再開" : "一時停止";
            string hint = "手札をタップ、またはドラッグ";
            if (arena.SelectedCard >= 0)
            {
                var card = HandCard(arena.SelectedCard);
                string problem = BlockingReason(match, arena.SelectedCard);
                hint = problem ?? (arena.SelectedCard == Arena.HandSize ? profile.ActiveLord.ability + "の発動場所を選択"
                    : card.name + (card.spell == null ? "を自陣に配置" : "の発動場所を選択"));
                battleHint.color = problem == null ? MenuWidgets.Mint : MenuWidgets.Copper;
            }
            else battleHint.color = MenuWidgets.Ivory;
            if (Time.unscaledTime < hintUntil) { hint = placementHint; battleHint.color = placementTint; }
            battleHint.text = countdown != null ? "対戦準備中" : arena.IsPaused ? "一時停止中" : hint;
            RefreshBattleFeedback(match);
            for (int i = 0; i < battleTiles.Length; i++)
            {
                var card = HandCard(i);
                var tile = battleTiles[i];
                bool leader = i == Arena.HandSize;
                if (visibleHand[i] != card)
                {
                    tile.Set(card, lobby.Portrait(card), leader ? 0 : profile.Level(card));
                    visibleHand[i] = card;
                }
                float fill = Mathf.Clamp01(match.Mana / Mathf.Max(1, card.cost));
                if (leader) fill = Mathf.Min(fill, 1 - match.LordRemaining / 30);
                Color readyColor = fill >= 1 ? MenuWidgets.Tier(card.rarity) : MenuWidgets.Line;
                tile.button.image.color = i == arena.SelectedCard ? (fill >= 1 ? MenuWidgets.Mint : MenuWidgets.Copper) : readyColor;
                tile.Readiness(fill);
            }
            if (visibleNext != match.NextCard)
            {
                visibleNext = match.NextCard;
                nextArt.texture = lobby.Portrait(visibleNext);
                nextArt.GetComponent<CanvasArt>().Render();
                nextName.text = visibleNext.name;
            }
            manaFill.rectTransform.anchorMax = new Vector2(match.Mana / 10, 1);
            manaAmount.text = $"マナ  {Mathf.FloorToInt(match.Mana)} / 10";
            UpdateHealth(match);
            if (match.Winner < 0 || resultPanel.activeSelf) return;
            PresentResult(match);
            EventSystem.current.SetSelectedGameObject(rematchButton.gameObject);
        }

        void UpdateHealth(Arena match)
        {
            foreach (var bar in health.Values) bar.Seen = false;
            occupiedHealth.Clear();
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
                float lift = HealthOffset(anchor, actor.Fort);
                bar.root.anchoredPosition = new Vector2(0, -6 + lift);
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
            root.sizeDelta = actor.Core ? new Vector2(40, 6.5f) : actor.Fort ? new Vector2(32, 6) : new Vector2(19, 5);
            var backdrop = root.GetComponent<Image>();
            backdrop.color = new Color32(7, 12, 20, 240);
            backdrop.raycastTarget = false;
            var fill = new GameObject("残りHP", typeof(RectTransform), typeof(Image)).GetComponent<Image>();
            fill.transform.SetParent(root, false);
            fill.color = actor.Team == 0 ? MenuWidgets.Mint : MenuWidgets.Copper;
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
            if (!lobby.Visible) { Fail(folder, "Title did not reach Home"); yield break; }
            yield return Capture(folder, "02-home");
            lobby.Show(ProgressionMenu.Page.Deck);
            yield return Capture(folder, "03-deck");
            lobby.Show(ProgressionMenu.Page.Gacha);
            lobby.BeginSummon(10);
            yield return new WaitForSecondsRealtime(4.4f);
            lobby.ShowAllResults();
            yield return Capture(folder, "04-summon");
            if (!VerifyProgression() || !VerifySupportScaling())
            {
                Fail(folder, "Deck replacement, collection growth or save verification failed");
                yield break;
            }
            lobby.Show(ProgressionMenu.Page.Growth);
            yield return Capture(folder, "05-growth");
            lobby.Show(ProgressionMenu.Page.Home);
            lobby.PlayButton.onClick.Invoke();
            yield return new WaitForSecondsRealtime(.2f);
            if (!countdownPanel.activeSelf) { Fail(folder, "Match countdown missing"); yield break; }
            yield return Capture(folder, "06-countdown");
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
            ExecuteEvents.Execute(handCards[2].gameObject, pointer, ExecuteEvents.beginDragHandler);
            ExecuteEvents.Execute(handCards[2].gameObject, pointer, ExecuteEvents.endDragHandler);
            if (arena.ManualDeployments != 2) { Fail(folder, "Tap and drag deployment were not both registered"); yield break; }
            int spawned = 0;
            foreach (Arena.Actor actor in arena.Match.Actors)
                if (actor.Team == 0 && !actor.Fort) spawned++;
            if (spawned != 4) { Fail(folder, "Knight and three goblins did not appear on the board"); yield break; }

            yield return new WaitForSecondsRealtime(9f);
            if (arena.Match.Hits < 1) { Fail(folder, "No hits in the live AI match"); yield break; }
            int hits = arena.Match.Hits;
            yield return Capture(folder, "07-battle");
            handCards[0].onClick.Invoke();
            pointer.position = enemy;
            ExecuteEvents.Execute(arenaBoard.gameObject, pointer, ExecuteEvents.pointerClickHandler);
            if (arena.ManualDeployments != 3 || arena.Match.Casts.Count != 1 || arena.Match.Casts[0].Key != "fireball")
            {
                Fail(folder, "The spell in the rotated hand did not cast on the enemy side");
                yield break;
            }
            pauseButton.onClick.Invoke();
            float elapsed = arena.Match.Elapsed;
            yield return new WaitForSecondsRealtime(.2f);
            if (arena.Match.Elapsed != elapsed) { Fail(folder, "Pause did not stop the match"); yield break; }
            ResumeMatch();
            homeButton.onClick.Invoke();
            if (!leaveOverlay || !leaveOverlay.gameObject.activeSelf) { Fail(folder, "Exit confirmation missing"); yield break; }
            ShowHome();
            if (!lobby.Visible || battleWorld.activeSelf) { Fail(folder, "Battle did not return to Home"); yield break; }
            File.WriteAllText(Path.Combine(folder, "result.json"),
                $"{{\"title\":true,\"home\":true,\"countdown\":true,\"tap\":true,\"drag\":true,\"enemySideRejected\":true,\"hits\":{hits},\"pause\":true,\"returnToHome\":true,\"deckSave\":true,\"growthSave\":true,\"width\":{Screen.width},\"height\":{Screen.height}}}");
            Application.Quit(0);
        }

        bool VerifyProgression()
        {
            string key = "oujou.unity.progression-check." + Guid.NewGuid().ToString("N");
            var saved = new CardProfile(library, key);
            saved.SetDeck(2);
            saved.SetLord(library.lords[3].key);
            UnityEngine.Random.State random = UnityEngine.Random.state;
            UnityEngine.Random.InitState(840);
            DeckCard added = null;
            DeckCard upgraded = null;
            for (int cycle = 0; cycle < 10 && (added == null || upgraded == null); cycle++)
            {
                foreach (DrawResult result in saved.Draw(10, cycle % 3))
                {
                    if (result.unlocked && added == null && saved.Replace(1, result.card.key)) added = result.card;
                    if (upgraded == null && saved.Upgrade(result.card)) upgraded = result.card;
                }
            }
            UnityEngine.Random.state = random;
            string first = saved.Active.cards[0];
            bool swapped = saved.Swap(0, 1) && !saved.Swap(0, 0) && !saved.Swap(0, CardProfile.DeckSize);
            var reopened = new CardProfile(library, key);
            bool passed = swapped && added != null && upgraded != null && reopened.DeckIndex == 2 &&
                reopened.Active.cards[0] == added.key && reopened.Active.cards[1] == first &&
                reopened.BattleCards()[7].key == library.lords[3].card &&
                reopened.Level(upgraded) == saved.Level(upgraded) && reopened.Pity == saved.Pity;
            reopened.SetDeck(0);
            passed &= reopened.Active.cards[1] == "archer";
            PlayerPrefs.DeleteKey(key);
            return passed;
        }

        bool VerifySupportScaling()
        {
            var opponents = JsonUtility.FromJson<FighterCatalog>(Resources.Load<TextAsset>("Comparison/characters").text).characters;
            var lineup = profile.BattleCards();
            lineup[1] = library.Card("knight");
            var spot = new System.Numerics.Vector2(190, 470);
            foreach (string key in new[] { "ward", "gust" })
            {
                lineup[0] = library.Card(key);
                var basic = new Arena(opponents, lineup, _ => 5, profile.ActiveLord);
                var upgraded = new Arena(opponents, lineup, _ => 6, profile.ActiveLord);
                if (!basic.Play(1, spot) || !basic.Play(0, spot) || !upgraded.Play(1, spot) || !upgraded.Play(0, spot))
                    return false;
                basic.Tick();
                upgraded.Tick();
                var before = basic.Actors[6];
                var after = upgraded.Actors[6];
                if (key == "ward" ? after.Ward <= before.Ward : after.Haste <= before.Haste) return false;
            }
            return true;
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
#if !(UNITY_WEBGL || UNITY_ANDROID || UNITY_IOS) || UNITY_EDITOR
            if (uiFont) DestroyImmediate(uiFont);
            if (titleFont) DestroyImmediate(titleFont);
#endif
        }
    }
}
