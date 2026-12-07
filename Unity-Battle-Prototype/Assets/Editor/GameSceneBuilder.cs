using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.SceneManagement;
using UnityEngine.UI;

namespace Oujou.Comparison
{
    internal static class GameSceneBuilder
    {
        public const string ScenePath = "Assets/Scenes/Game.unity";
        static readonly Color Ink = new Color32(9, 15, 26, 255);
        static readonly Color Panel = new Color32(20, 31, 47, 255);
        static readonly Color Frame = new Color32(68, 80, 99, 255);
        static readonly Color Gold = new Color32(221, 182, 113, 255);
        static readonly Color Ivory = new Color32(248, 240, 222, 255);
        static readonly Color Subdued = new Color32(190, 204, 220, 255);
        static readonly Color Clear = new Color(1, 1, 1, 0);
        static Font font;

        [MenuItem("王城決戦/Unity版を開く")]
        public static void Open()
        {
            if (!EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) return;
            Ensure();
            EditorSceneManager.OpenScene(ScenePath, OpenSceneMode.Single);
        }

        public static void Ensure()
        {
            if (File.Exists(ScenePath)) return;
            font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            MakeGame();
            if (!EditorSceneManager.SaveScene(scene, ScenePath))
                throw new IOException("Could not save " + ScenePath);
        }

        static void MakeGame()
        {
            var backdrop = new GameObject("画面背景カメラ").AddComponent<Camera>();
            backdrop.clearFlags = CameraClearFlags.SolidColor;
            backdrop.backgroundColor = Ink;
            backdrop.cullingMask = 0;
            backdrop.depth = -1;
            new GameObject("入力", typeof(EventSystem), typeof(StandaloneInputModule));

            var root = new GameObject("王城決戦", typeof(RectTransform), typeof(Canvas), typeof(CanvasScaler),
                typeof(GraphicRaycaster), typeof(GameShell));
            var shell = root.GetComponent<GameShell>();
            root.GetComponent<Canvas>().renderMode = RenderMode.ScreenSpaceOverlay;
            var scale = root.GetComponent<CanvasScaler>();
            scale.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scale.referenceResolution = new Vector2(390, 844);
            scale.matchWidthOrHeight = .52f;
            shell.safeFrame = CanvasRect("縦画面・セーフエリア", root.transform, 0, 0, 1, 1);

            MakeTitle(shell);
            MakeHome(shell);
            MakeBattle(shell);
            shell.dragCard = Art("ドラッグ中のカード", root.transform, .5f, .5f, .5f, .5f, "Cards/knight", true);
            shell.dragCard.rectTransform.sizeDelta = new Vector2(52, 69);
            shell.dragCard.gameObject.SetActive(false);
            var overlay = Surface("切り替えの光", root.transform, 0, 0, 1, 1, new Color(.67f, .84f, 1));
            shell.transition = overlay.gameObject.AddComponent<CanvasGroup>();
            shell.transition.alpha = 0;
            shell.transition.interactable = false;
            shell.transition.blocksRaycasts = false;
            shell.homeScreen.SetActive(false);
            shell.battleWorld.SetActive(false);
            shell.battleScreen.SetActive(false);
        }

        static void MakeTitle(GameShell shell)
        {
            var root = CanvasRect("タイトル", shell.safeFrame, 0, 0, 1, 1);
            shell.titleScreen = root.gameObject;
            shell.titleArt = Art("聖櫃の姫", root, 0, 0, 1, 1, "Shell/title", true);
            Art("画面の陰影", root, 0, 0, 1, 1, "Shell/shade");
            Surface("上辺", root, .10f, .919f, .90f, .921f, new Color(.85f, .68f, .40f, .55f));
            Label("王城決戦", root, .06f, .790f, .94f, .905f, "王城決戦", 58, Ivory, TextAnchor.MiddleCenter, true);
            Surface("紋飾り", root, .41f, .788f, .59f, .790f, Gold);
            shell.startButton = Control("タイトルを進める", root, 0, 0, 1, 1, Clear);
            var start = Surface("開始の表示", root, .17f, .079f, .83f, .156f, Gold).rectTransform;
            var inside = Surface("開始ラベルの背景", start, 0, 0, 1, 1, new Color32(13, 23, 39, 242));
            Inset(inside.rectTransform, 1.6f);
            Label("開始の操作", start, .025f, 0, .975f, 1, "タップしてスタート", 20, Ivory, TextAnchor.MiddleCenter, true);
            var orb = CanvasRect("聖櫃の光源", root, .643f, .511f, .643f, .511f);
            shell.titleLight = orb;
            shell.orbGlow = Art("青い明滅", orb, 0, 0, 1, 1, "Shell/glow");
            shell.orbGlow.rectTransform.sizeDelta = new Vector2(105, 105);
            shell.lightSpecks = new RectTransform[10];
            for (int i = 0; i < shell.lightSpecks.Length; i++)
            {
                var spark = Art("集まる光 " + (i + 1), orb, 0, 0, 1, 1, "Shell/glow");
                spark.color = new Color(.63f, .87f, 1);
                spark.rectTransform.sizeDelta = Vector2.one * (6 + i % 3 * 2);
                spark.gameObject.AddComponent<CanvasGroup>();
                shell.lightSpecks[i] = spark.rectTransform;
            }
            shell.flashGlow = Art("画面へ広がる光", orb, 0, 0, 1, 1, "Shell/glow");
            shell.flashGlow.color = Clear;
            shell.orbFlash = shell.flashGlow.rectTransform;
            shell.orbFlash.sizeDelta = new Vector2(130, 130);
        }

        static void MakeHome(GameShell shell)
        {
            var root = Surface("ホーム", shell.safeFrame, 0, 0, 1, 1, Ink).rectTransform;
            shell.homeScreen = root.gameObject;
            Label("王城決戦", root, .06f, .910f, .72f, .975f, "王城決戦", 29, Ivory, TextAnchor.MiddleLeft, true);
            Label("現在の画面", root, .68f, .916f, .94f, .967f, "ホーム", 15, Subdued, TextAnchor.MiddleRight);

            var hero = Surface("AI対戦パネル", root, .055f, .611f, .945f, .896f, Frame).rectTransform;
            var heroArt = Art("城を望む聖櫃の姫", hero, 0, 0, 1, 1, "Shell/home", true);
            Inset(heroArt.rectTransform, 1.5f);
            Art("見出しの陰影", hero, .002f, .003f, .998f, .997f, "Shell/shade");
            Label("対戦モード", hero, .055f, .202f, .945f, .469f, "AI対戦", 35, Ivory, TextAnchor.MiddleLeft, true);
            Label("勝利条件", hero, .055f, .064f, .945f, .221f, "敵の本陣を落とす", 15, Ivory, TextAnchor.MiddleLeft);
            Surface("編成見出しの区切り", root, .056f, .537f, .063f, .572f, Gold);
            Label("出撃カード", root, .084f, .524f, .94f, .586f, "出撃カード", 22, Ivory, TextAnchor.MiddleLeft, true);

            var cards = Specs();
            shell.previewCards = new Button[cards.Length];
            for (int i = 0; i < cards.Length; i++)
            {
                float x = .055f + i * .301f;
                shell.previewCards[i] = Card(root, cards[i], x, .313f, x + .289f, .517f);
            }

            var stats = Surface("出撃カードの性能", root, .055f, .182f, .945f, .289f, Panel).rectTransform;
            shell.detailName = Label("選択中のカード名", stats, .045f, .50f, .955f, .94f, "", 20, Ivory, TextAnchor.MiddleLeft, true);
            shell.detailStats = Label("HP・攻撃・射程", stats, .045f, .12f, .955f, .52f, "", 16, Subdued, TextAnchor.MiddleLeft);

            shell.playButton = Control("AIと対戦する", root, .055f, .058f, .945f, .136f, Gold);
            Label("対戦開始", shell.playButton.transform, 0, 0, 1, 1, "AIと対戦する", 22, Ink, TextAnchor.MiddleCenter, true);
        }

        static void MakeBattle(GameShell shell)
        {
            var root = CanvasRect("対戦HUD", shell.safeFrame, 0, 0, 1, 1);
            shell.battleScreen = root.gameObject;
            shell.homeButton = Control("ホームに戻る", root, .040f, .912f, .271f, .974f, Panel);
            Label("戻る", shell.homeButton.transform, 0, 0, 1, 1, "ホーム", 16, Ivory, TextAnchor.MiddleCenter);
            shell.pauseButton = Control("対戦の停止・再開", root, .733f, .912f, .960f, .974f, Panel);
            shell.pauseLabel = Label("対戦の状態", shell.pauseButton.transform, 0, 0, 1, 1, "一時停止", 15, Ivory, TextAnchor.MiddleCenter);
            shell.matchClock = Label("経過時間", root, .282f, .908f, .722f, .977f, "00:00", 30, Ivory, TextAnchor.MiddleCenter, true);

            var boardBox = CanvasRect("盤面の表示領域", root, .023f, .192f, .977f, .903f);
            shell.arenaBoard = CanvasRect("盤面・配置入力", boardBox, 0, 0, 1, 1);
            var fit = shell.arenaBoard.gameObject.AddComponent<AspectRatioFitter>();
            fit.aspectMode = AspectRatioFitter.AspectMode.FitInParent;
            fit.aspectRatio = Arena.Width / Arena.Height;
            var boardInput = shell.arenaBoard.gameObject.AddComponent<Image>();
            boardInput.color = Clear;
            var drop = shell.arenaBoard.gameObject.AddComponent<CardPlacementInput>();
            drop.shell = shell;

            var cards = Specs();
            shell.handCards = new Button[cards.Length];
            for (int i = 0; i < cards.Length; i++)
            {
                float x = .04f + i * .31f;
                shell.handCards[i] = Card(root, cards[i], x, .063f, x + .298f, .188f);
                var drag = shell.handCards[i].gameObject.AddComponent<CardPlacementInput>();
                drag.shell = shell;
                drag.card = i;
            }
            shell.battleHint = Label("配置の案内", root, .035f, .008f, .965f, .057f,
                "カードを自陣にドラッグ、またはタップで配置", 14, Subdued, TextAnchor.MiddleCenter);
            var count = Surface("開始カウントダウン", root, .23f, .444f, .77f, .620f, new Color32(9, 16, 27, 234));
            shell.countdownPanel = count.gameObject;
            shell.countdownText = Label("マッチ開始まで", count.transform, .05f, .07f, .95f, .93f,
                "AI守備隊\n3", 28, Ivory, TextAnchor.MiddleCenter, true);
            shell.countdownPanel.SetActive(false);

            var result = Surface("対戦結果", root, .095f, .400f, .905f, .645f, Panel);
            result.raycastTarget = true;
            shell.resultPanel = result.gameObject;
            shell.resultText = Label("勝敗", result.transform, .06f, .43f, .94f, .95f, "勝利", 44, Gold, TextAnchor.MiddleCenter, true);
            shell.rematchButton = Control("もう一度", result.transform, .11f, .095f, .89f, .39f, Gold);
            Label("もう一度の操作", shell.rematchButton.transform, 0, 0, 1, 1, "もう一度", 18, Ink, TextAnchor.MiddleCenter, true);
            shell.resultPanel.SetActive(false);

            shell.battleWorld = new GameObject("対戦ワールド");
            shell.arena = shell.battleWorld.AddComponent<ArenaView>();
            var camera = new GameObject("対戦カメラ").AddComponent<Camera>();
            camera.transform.SetParent(shell.battleWorld.transform, false);
            camera.depth = 1;
            camera.orthographic = true;
            camera.orthographicSize = Arena.Height / 200;
            camera.transform.position = new Vector3(2, 3.5f, -10);
            var arenaFields = new SerializedObject(shell.arena);
            arenaFields.FindProperty("fieldCamera").objectReferenceValue = camera;
            arenaFields.FindProperty("nativeBoard").objectReferenceValue = shell.arenaBoard;
            arenaFields.ApplyModifiedPropertiesWithoutUndo();
        }

        static FighterSpec[] Specs() => JsonUtility.FromJson<FighterCatalog>(
            Resources.Load<TextAsset>("Comparison/characters").text).characters;

        static Button Card(Transform parent, FighterSpec card, float x0, float y0, float x1, float y1)
        {
            var button = Control(card.name, parent, x0, y0, x1, y1, Frame);
            var interior = Surface("カード面", button.transform, 0, 0, 1, 1, Ink);
            Inset(interior.rectTransform, 2);
            Art("イラスト", interior.transform, 0, .245f, 1, 1, "Cards/" + card.key, true);
            Label("カード名", interior.transform, .025f, .02f, .975f, .251f, card.name, 15, Ivory, TextAnchor.MiddleCenter, true);
            return button;
        }

        static RectTransform CanvasRect(string name, Transform parent, float x0, float y0, float x1, float y1)
        {
            var rect = new GameObject(name, typeof(RectTransform)).GetComponent<RectTransform>();
            rect.SetParent(parent, false);
            rect.anchorMin = new Vector2(x0, y0);
            rect.anchorMax = new Vector2(x1, y1);
            rect.offsetMin = rect.offsetMax = Vector2.zero;
            return rect;
        }

        static void Inset(RectTransform rect, float amount)
        {
            rect.offsetMin = Vector2.one * amount;
            rect.offsetMax = -Vector2.one * amount;
        }

        static Image Surface(string name, Transform parent, float x0, float y0, float x1, float y1, Color tint)
        {
            var image = CanvasRect(name, parent, x0, y0, x1, y1).gameObject.AddComponent<Image>();
            image.color = tint;
            image.raycastTarget = false;
            return image;
        }

        static RawImage Art(string name, Transform parent, float x0, float y0, float x1, float y1,
            string path, bool crop = false)
        {
            var image = CanvasRect(name, parent, x0, y0, x1, y1).gameObject.AddComponent<RawImage>();
            image.texture = Resources.Load<Texture2D>("Comparison/" + path);
            image.raycastTarget = false;
            if (crop)
            {
                var cover = image.gameObject.AddComponent<CanvasArt>();
                cover.image = image;
            }
            return image;
        }

        static Text Label(string name, Transform parent, float x0, float y0, float x1, float y1,
            string text, int size, Color color, TextAnchor anchor, bool bold = false)
        {
            var label = CanvasRect(name, parent, x0, y0, x1, y1).gameObject.AddComponent<Text>();
            label.font = font;
            label.text = text;
            label.fontSize = size;
            label.resizeTextForBestFit = true;
            label.resizeTextMinSize = Mathf.Max(12, Mathf.RoundToInt(size * .75f));
            label.resizeTextMaxSize = size;
            label.fontStyle = bold ? FontStyle.Bold : FontStyle.Normal;
            label.color = color;
            label.alignment = anchor;
            label.horizontalOverflow = HorizontalWrapMode.Overflow;
            label.raycastTarget = false;
            return label;
        }

        static Button Control(string name, Transform parent, float x0, float y0, float x1, float y1, Color color)
        {
            var background = Surface(name, parent, x0, y0, x1, y1, color);
            background.raycastTarget = true;
            var button = background.gameObject.AddComponent<Button>();
            button.targetGraphic = background;
            var colors = button.colors;
            colors.highlightedColor = new Color(1.10f, 1.10f, 1.10f, 1);
            colors.selectedColor = new Color(1.04f, 1.04f, 1.04f, 1);
            colors.pressedColor = new Color(.83f, .83f, .83f, 1);
            button.colors = colors;
            return button;
        }
    }
}
