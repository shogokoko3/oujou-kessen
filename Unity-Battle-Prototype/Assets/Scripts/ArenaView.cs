using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using P = System.Numerics.Vector2;

namespace Oujou.Comparison
{
    public sealed class ArenaView : MonoBehaviour
    {
        const string ResourcesRoot = "Comparison/";
        const float PixelsPerUnit = 100;
        readonly Dictionary<int, SpriteRenderer> figures = new Dictionary<int, SpriteRenderer>();
        readonly Dictionary<int, BoneFighter> rigs = new Dictionary<int, BoneFighter>();
        readonly Dictionary<string, Sprite[]> additionalPoses = new Dictionary<string, Sprite[]>();
        readonly Dictionary<string, Sprite[]> spellFrames = new Dictionary<string, Sprite[]>();
        readonly Dictionary<Arena.Cast, SpriteRenderer> spellFigures = new Dictionary<Arena.Cast, SpriteRenderer>();
        readonly Dictionary<int, Vector3> releaseTips = new Dictionary<int, Vector3>();
        readonly Dictionary<int, float> releaseAngles = new Dictionary<int, float>();
        readonly List<SpriteRenderer> arrows = new List<SpriteRenderer>();
        readonly List<int> expired = new List<int>();
        readonly float[] frameTimes = new float[240];
        readonly float[] sortedTimes = new float[240];
        FighterSpec[] cards;
        DeckLibrary campaignLibrary;
        CardProfile campaignProfile;
        BattleEffects battleEffects;
        Sprite[][][] poses;
        RigArtwork[] rigArtwork;
        Material stringMaterial;
        Texture2D[] portraits;
        Sprite keep, bastion, arrow, footprintShadow;
        Arena arena;
        [SerializeField] Camera fieldCamera;
        [SerializeField] RectTransform nativeBoard;
        readonly Vector3[] boardCorners = new Vector3[4];
        Font font;
        GUIStyle title, label, action, cardLabel;
        Rect board, safe;
        int picked = -1, mode = 2, samples, frameIndex;
        float accumulator, mean, percentile, reportAt, began;
        bool paused, automation;
        string reviewDirectory;
        StreamWriter reviewLog;
        int reviewFrame;
        bool reviewCapturing;
        [Serializable]
        sealed class ReviewWindow
        {
            public int begin, end;
            public float x, y, span;
        }
        [Serializable]
        sealed class ReviewPlan
        {
            public ReviewWindow[] windows;
        }
        ReviewWindow[] reviewWindows;
        RenderTexture reviewSurface;
        Texture2D reviewPixels;
        static readonly Color Ink = new Color32(14, 22, 35, 255);
        static readonly Color Gold = new Color32(239, 207, 151, 255);
        static readonly Color Good = new Color32(100, 221, 214, 255);
        static readonly Color Red = new Color32(232, 105, 93, 255);

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Launch()
        {
            if (UnityEngine.SceneManagement.SceneManager.GetActiveScene().name == "Arena" &&
                !FindAnyObjectByType<ArenaView>(FindObjectsInactive.Include))
                new GameObject("王城決戦 比較試作").AddComponent<ArenaView>();
        }

        public Arena Match => arena;
        public int SelectedCard => picked;
        public bool IsPaused => paused;
        public int ManualDeployments { get; private set; }

        public void BeginManualMatch()
        {
            ResetMatch();
            arena.AutoAllies = false;
            Canvas.ForceUpdateCanvases();
            Layout();
        }

        public void BeginCampaign(DeckLibrary library, CardProfile profile)
        {
            campaignLibrary = library;
            campaignProfile = profile;
            BeginManualMatch();
        }

        public void SetPaused(bool value) => paused = value;

#if !UNITY_WEBGL || UNITY_EDITOR
        internal void BeginCardReview(DeckLibrary library, CardProfile profile, DeckCard[] lineup, LordCard leader)
        {
            campaignLibrary = library;
            campaignProfile = profile;
            ResetMatch();
            arena = new Arena(cards, lineup, profile.Level, leader);
            paused = true;
        }

        internal void AdvanceCardReview(int frames)
        {
            for (int i = 0; i < frames; i++) TickMatch();
            DrawMatch();
        }

        internal byte[] CaptureCardReview(RenderTexture surface, Texture2D pixels)
        {
            var previous = RenderTexture.active;
            var cameraRect = fieldCamera.rect;
            fieldCamera.rect = new Rect(0, 0, 1, 1);
            fieldCamera.targetTexture = surface;
            fieldCamera.Render();
            RenderTexture.active = surface;
            pixels.ReadPixels(new Rect(0, 0, surface.width, surface.height), 0, 0, false);
            RenderTexture.active = previous;
            fieldCamera.targetTexture = null;
            fieldCamera.rect = cameraRect;
            return pixels.EncodeToJPG(78);
        }
#endif

        public void SelectCard(int card)
        {
            int choices = campaignProfile == null ? cards.Length : Arena.HandSize + 1;
            picked = card >= 0 && card < choices ? card : -1;
        }

        public bool TryDeploy(int card, Vector2 screenPoint)
        {
            if (arena == null || (nativeBoard && paused) || !TryFieldPoint(screenPoint, out var position)) return false;
            bool deployed = campaignProfile == null ? arena.Deploy(0, card, position) : arena.Play(card, position);
            if (!deployed) return false;
            arena.AutoAllies = false;
            picked = -1;
            ManualDeployments++;
            return true;
        }

        public bool IsDeploymentPoint(int card, Vector2 screenPoint) =>
            !paused && arena != null && TryFieldPoint(screenPoint, out var position) &&
            (campaignProfile == null ? arena.CanDeploy(0, card, position) : arena.CanPlay(card, position));

        bool TryFieldPoint(Vector2 screenPoint, out P position)
        {
            var pointer = new Vector2(screenPoint.x, Screen.height - screenPoint.y);
            position = default;
            if (!board.Contains(pointer)) return false;
            position = new P((pointer.x - board.x) * Arena.Width / board.width,
                (pointer.y - board.y) * Arena.Height / board.height);
            return true;
        }

        static T Need<T>(string name) where T : UnityEngine.Object
        {
            var asset = Resources.Load<T>(ResourcesRoot + name);
            if (!asset) throw new InvalidOperationException("Missing comparison asset " + name);
            return asset;
        }

        void Awake()
        {
            if (Application.platform != RuntimePlatform.WebGLPlayer)
                Screen.orientation = ScreenOrientation.Portrait;
            Application.targetFrameRate = 60;
            QualitySettings.vSyncCount = 0;
#if !UNITY_WEBGL || UNITY_EDITOR
            var args = Environment.GetCommandLineArgs();
            automation = Array.IndexOf(args, "--comparison-automation") >= 0;
            int review = Array.IndexOf(args, "--ik-review");
            if (review >= 0 && review + 2 < args.Length && int.TryParse(args[review + 2], out int sampleMode))
            {
                reviewDirectory = args[review + 1];
                mode = Mathf.Clamp(sampleMode, 1, 2);
                Directory.CreateDirectory(reviewDirectory);
                reviewLog = new StreamWriter(Path.Combine(reviewDirectory, "track.csv"));
                reviewLog.WriteLine("frame,id,team,card,x,y,headingX,headingY,walk,attack,released,target,hp,hits,foot0x,foot0y,foot1x,foot1y,contact0,contact1,miss0,miss1");
                int detail = Array.IndexOf(args, "--ik-detail");
                if (detail >= 0 && detail + 1 < args.Length)
                {
                    reviewWindows = JsonUtility.FromJson<ReviewPlan>(File.ReadAllText(args[detail + 1])).windows;
                    reviewSurface = new RenderTexture(448, 448, 24);
                    reviewPixels = new Texture2D(448, 448, TextureFormat.RGB24, false);
                }
            }
#endif
            began = Time.realtimeSinceStartup;
            cards = JsonUtility.FromJson<FighterCatalog>(Need<TextAsset>("characters").text).characters;
            rigArtwork = Array.ConvertAll(cards, card => new RigArtwork(card.key));
            stringMaterial = new Material(Shader.Find("Sprites/Default"));
            if (!nativeBoard) LoadComparisonArt();
            keep = Whole("keep", new Vector2(.5f, .24f));
            bastion = Whole("bastion", new Vector2(.5f, .19f));
            arrow = Whole("arrow", new Vector2(.9f, .5f));
            footprintShadow = Whole("footprint-shadow", new Vector2(.5f, .5f));

            if (!fieldCamera)
            {
                fieldCamera = new GameObject("盤面カメラ").AddComponent<Camera>();
                fieldCamera.transform.SetParent(transform, false);
            }
            fieldCamera.orthographic = true;
            fieldCamera.orthographicSize = Arena.Height / PixelsPerUnit / 2;
            fieldCamera.clearFlags = CameraClearFlags.SolidColor;
            fieldCamera.backgroundColor = Ink;
            fieldCamera.transform.position = new Vector3(2, 3.5f, -10);
            Place("地形", Whole("board", new Vector2(.5f, .5f)), new P(200, 350), -20, 400, 700);
            if (!nativeBoard)
                font = Font.CreateDynamicFontFromOSFont(new[] { "Yu Gothic UI", "Meiryo", "Hiragino Sans", "Noto Sans CJK JP", "Arial" }, 18);
            ResetMatch();
        }

        void LoadComparisonArt()
        {
            portraits = new Texture2D[cards.Length];
            poses = new Sprite[2][][];
            for (int variant = 0; variant < 2; variant++)
            {
                poses[variant] = new Sprite[cards.Length][];
                for (int card = 0; card < cards.Length; card++)
                {
                    var info = cards[card];
                    var atlas = Need<Texture2D>((variant == 0 ? "Original/" : "Quiet/") + info.key);
                    atlas.filterMode = FilterMode.Bilinear;
                    int count = info.perDirection * 3;
                    poses[variant][card] = new Sprite[count];
                    for (int frame = 0; frame < count; frame++)
                    {
                        var region = new Rect((frame % info.columns) * info.tile,
                            atlas.height - (frame / info.columns + 1) * info.tile, info.tile, info.tile);
                        poses[variant][card][frame] = Sprite.Create(atlas, region,
                            new Vector2(info.anchorX, info.anchorY), PixelsPerUnit * info.zoom, 0, SpriteMeshType.FullRect);
                    }
                    portraits[card] = Need<Texture2D>("Cards/" + info.key);
                }
            }
        }

        Sprite Whole(string name, Vector2 pivot)
        {
            var texture = Need<Texture2D>(name);
            return Sprite.Create(texture, new Rect(0, 0, texture.width, texture.height), pivot,
                PixelsPerUnit, 0, SpriteMeshType.FullRect);
        }

        static Vector3 World(P field) => new Vector3(field.X / PixelsPerUnit, (Arena.Height - field.Y) / PixelsPerUnit, 0);

        SpriteRenderer Place(string name, Sprite sprite, P p, int order, float w, float h)
        {
            var renderer = new GameObject(name).AddComponent<SpriteRenderer>();
            renderer.transform.SetParent(transform, false);
            renderer.sprite = sprite;
            renderer.sortingOrder = order;
            renderer.transform.position = World(p);
            if (sprite) renderer.transform.localScale = new Vector3(w / sprite.rect.width, h / sprite.rect.height, 1);
            return renderer;
        }

        void ResetMatch()
        {
            foreach (var figure in figures.Values) Destroy(figure.gameObject);
            foreach (var rig in rigs.Values) Destroy(rig.Root);
            foreach (var item in arrows) Destroy(item.gameObject);
            foreach (var effect in spellFigures.Values) Destroy(effect.gameObject);
            spellFigures.Clear();
            figures.Clear();
            rigs.Clear();
            releaseTips.Clear();
            releaseAngles.Clear();
            arrows.Clear();
            battleEffects?.Hide();
            arena = campaignProfile == null ? new Arena(cards) :
                new Arena(cards, campaignProfile.BattleCards(), campaignProfile.Level, campaignProfile.ActiveLord);
            accumulator = 0;
            picked = -1;
            ManualDeployments = 0;
            paused = false;
        }

        void Layout()
        {
            if (nativeBoard)
            {
                nativeBoard.GetWorldCorners(boardCorners);
                Vector2 start = RectTransformUtility.WorldToScreenPoint(null, boardCorners[0]);
                Vector2 end = RectTransformUtility.WorldToScreenPoint(null, boardCorners[2]);
                if (end.x <= start.x || end.y <= start.y) return;
                board = new Rect(start.x, Screen.height - end.y, end.x - start.x, end.y - start.y);
                SetViewport();
                return;
            }
            Rect inset = Screen.safeArea;
            safe = new Rect(inset.x, Screen.height - inset.yMax, inset.width, inset.height);
            float width = Mathf.Max(20, Mathf.Min(safe.width - 18, (safe.height - 166) * Arena.Width / Arena.Height));
            float height = width * Arena.Height / Arena.Width;
            float oy = safe.y + 53 + Mathf.Max(0, (safe.height - 166 - height) / 2);
            board = new Rect(safe.center.x - width / 2, oy, width, height);
            SetViewport();
        }

        void SetViewport()
        {
            fieldCamera.rect = new Rect(board.x / Screen.width, 1 - board.yMax / Screen.height,
                board.width / Screen.width, board.height / Screen.height);
        }

        void Update()
        {
            Layout();
            if (reviewLog != null)
            {
                if (reviewCapturing) return;
                TickMatch();
                TickMatch();
                DrawMatch();
                StartCoroutine(CaptureReviewFrame());
                return;
            }
            if (!nativeBoard && !automation && Input.GetMouseButtonDown(0) && picked >= 0)
                TryDeploy(picked, Input.mousePosition);
            if (!paused)
            {
                accumulator += Mathf.Min(.1f, Time.unscaledDeltaTime);
                while (accumulator >= Arena.Step)
                {
                    TickMatch();
                    accumulator -= Arena.Step;
                }
            }
            DrawMatch();
            Measure();
        }

        void TickMatch()
        {
            arena.Tick();
            foreach (var shot in arena.Projectiles)
            {
                if (arena.Elapsed != shot.ReleasedAt) continue;
                if (rigs.TryGetValue(shot.SourceId, out var bow))
                {
                    releaseTips[shot.SourceId] = bow.ArrowTip;
                    releaseAngles[shot.SourceId] = bow.ArrowAngle;
                }
            }
            foreach (var actor in arena.Actors)
            {
                if (actor.Fort) continue;
                int rigIndex = Array.FindIndex(cards, spec => spec.key == actor.Spec.key);
                if (rigIndex < 0) continue;
                if (!rigs.TryGetValue(actor.Id, out var rig))
                {
                    rig = new BoneFighter(rigIndex, rigArtwork[rigIndex], arrow, footprintShadow, stringMaterial);
                    rig.Root.transform.SetParent(transform, false);
                    if (nativeBoard) rig.SetViewScale(1.20f);
                    rigs.Add(actor.Id, rig);
                }
                rig.Advance(actor);
            }
        }

        void DrawMatch()
        {
            foreach (var actor in arena.Actors)
            {
                bool rigged = !actor.Fort && Array.Exists(cards, spec => spec.key == actor.Spec.key);
                rigs.TryGetValue(actor.Id, out var rig);
                var extra = !actor.Fort && !rigged ? GetAdditionalPoses(actor.Spec) : null;
                if (!figures.TryGetValue(actor.Id, out var figure))
                {
                    figure = actor.Fort
                        ? Place(actor.Core ? "本陣" : "砦", actor.Core ? keep : bastion, actor.Position, 0,
                            actor.Core ? 90 : 61, actor.Core ? 73 : 58)
                        : Place(actor.Spec.name, extra != null ? extra[0] : nativeBoard ? null : poses[1][actor.Card][0], actor.Position, 0,
                            actor.Spec.tile, actor.Spec.tile);
                    figures.Add(actor.Id, figure);
                    if (nativeBoard && !actor.Fort && !rigged) figure.transform.localScale *= actor.Spec.key == "goblin" ? 1.32f : 1.15f;
                }
                figure.enabled = actor.Alive && (actor.Fort || !rigged || mode < 2);
                Vector3 world = World(actor.Position);
                if (campaignLibrary != null && !actor.Fort)
                {
                    if (actor.Spec.air) world += Vector3.up * (.05f + .025f * Mathf.Sin(arena.Elapsed * 6 + actor.Id));
                    if (actor.Submerged) world -= Vector3.up * .14f;
                    if (actor.AttackAge >= 0 && (actor.Spec.key is "goblin" or "rider"))
                    {
                        float thrust = Mathf.SmoothStep(0, 1, (actor.AttackAge / actor.Spec.windup - .58f) / .42f) *
                            (1 - Mathf.SmoothStep(0, 1, (actor.AttackAge - actor.Spec.windup) / (actor.Spec.recovery * .58f)));
                        world += new Vector3(actor.Aim.X, -actor.Aim.Y, 0) * thrust * (actor.Spec.key == "rider" ? .063f : .040f);
                    }
                }
                figure.transform.position = world;
                figure.sortingOrder = 10 + (int)actor.Position.Y;
                figure.color = actor.HitFlash > 0 ? Color.white : actor.Team == 1 ? new Color(1f, .74f, .65f) :
                    nativeBoard ? new Color(.83f, .94f, 1f) : Color.white;
                if (!actor.Fort && actor.Submerged) figure.color = new Color(.57f, .76f, .94f, .53f);
                if (actor.Fort) continue;
                if (rigged)
                {
                    rig?.Show(mode == 2, figure.color);
                    if (mode == 2) continue;
                }
                var spec = actor.Spec;
                P direction = actor.AttackAge >= 0 ? actor.Aim : actor.Direction;
                int group = Mathf.Abs(direction.Y) < .32f ? 0 : direction.Y > 0 ? 1 : 2;
                figure.flipX = direction.X < -.095f || Mathf.Abs(direction.X) <= .095f && actor.Team == 1;
                int frame = 0;
                if (actor.AttackAge >= 0)
                {
                    float phase = Mathf.Clamp01(actor.AttackAge / Mathf.Max(.01f, spec.windup + spec.recovery));
                    frame = 1 + spec.walkFrames + Mathf.RoundToInt(phase * (spec.attackFrames - 1));
                }
                else if (actor.Walking)
                {
                    float phase = Mathf.Repeat(actor.Distance * spec.walkRate / (2 * Mathf.PI), 1);
                    frame = 1 + Mathf.Min(spec.walkFrames - 1, (int)(phase * spec.walkFrames));
                }
                figure.sprite = (extra ?? poses[mode][actor.Card])[group * spec.perDirection + frame];
            }

            expired.Clear();
            foreach (var kv in figures)
            {
                bool alive = false;
                foreach (var actor in arena.Actors) if (actor.Id == kv.Key) { alive = true; break; }
                if (!alive) expired.Add(kv.Key);
            }
            foreach (var id in expired)
            {
                Destroy(figures[id].gameObject);
                figures.Remove(id);
                if (rigs.TryGetValue(id, out var rig))
                {
                    Destroy(rig.Root);
                    rigs.Remove(id);
                }
                // A projectile already in flight can outlive its archer.
            }
            expired.Clear();
            foreach (var id in releaseTips.Keys)
            {
                if (rigs.ContainsKey(id)) continue;
                bool flying = false;
                foreach (var shot in arena.Projectiles)
                    if (shot.SourceId == id) { flying = true; break; }
                if (!flying) expired.Add(id);
            }
            foreach (var id in expired) { releaseTips.Remove(id); releaseAngles.Remove(id); }

            if (campaignLibrary != null)
            {
                battleEffects ??= new BattleEffects(transform, arrow);
                DrawSpells();
                battleEffects.Draw(arena, releaseTips);
                return;
            }
            for (int i = 0; i < arena.Projectiles.Count; i++)
            {
                var shot = arena.Projectiles[i];
                if (i == arrows.Count) arrows.Add(Place("矢", arrow, shot.Position, 1000, 19, 5));
                var sprite = arrows[i];
                sprite.enabled = true;
                Vector3 position = World(shot.Position) + Vector3.up * .16f;
                float angle = -Mathf.Atan2(shot.Direction.Y, shot.Direction.X) * Mathf.Rad2Deg;
                if (mode == 2 && releaseTips.TryGetValue(shot.SourceId, out Vector3 tip))
                {
                    float age = arena.Elapsed - shot.ReleasedAt;
                    float bowAngle = releaseAngles[shot.SourceId];
                    var facing = Quaternion.Euler(0, 0, bowAngle) * Vector3.right;
                    float progress = Mathf.SmoothStep(0, 1, (age - .025f) / .070f);
                    position = Vector3.Lerp(tip + facing * (age * 5.3f), position, progress);
                    angle = Mathf.LerpAngle(bowAngle, angle, progress);
                }
                sprite.transform.position = position;
                sprite.transform.rotation = Quaternion.Euler(0, 0, angle);
            }
            for (int i = arena.Projectiles.Count; i < arrows.Count; i++) arrows[i].enabled = false;
        }

        Sprite[] GetAdditionalPoses(FighterSpec spec)
        {
            if (additionalPoses.TryGetValue(spec.key, out var posesForCard)) return posesForCard;
            var atlas = Need<Texture2D>("Deck/Arena/" + spec.key);
            posesForCard = new Sprite[spec.perDirection * 3];
            for (int frame = 0; frame < posesForCard.Length; frame++)
            {
                var part = new Rect((frame % spec.columns) * spec.tile, atlas.height - (frame / spec.columns + 1) * spec.tile, spec.tile, spec.tile);
                posesForCard[frame] = Sprite.Create(atlas, part, new Vector2(spec.anchorX, spec.anchorY),
                    PixelsPerUnit * spec.zoom, 0, SpriteMeshType.FullRect);
            }
            additionalPoses.Add(spec.key, posesForCard);
            return posesForCard;
        }

        void DrawSpells()
        {
            foreach (var entry in spellFigures) entry.Value.enabled = false;
            foreach (var cast in arena.Casts)
            {
                if (!spellFigures.TryGetValue(cast, out var view))
                {
                    view = new GameObject(cast.Key).AddComponent<SpriteRenderer>();
                    view.transform.SetParent(transform, false);
                    view.transform.position = World(cast.Position);
                    view.sortingOrder = 760;
                    spellFigures.Add(cast, view);
                }
                var film = Array.Find(campaignLibrary.effects, item => item.key == cast.Key);
                if (film == null || cast.Key is "healarrow" or "thunder") continue;
                var frames = GetSpellFrames(film);
                float age = arena.Elapsed - cast.ResolveAt;
                float time = age / film.duration;
                float phase = film.loop && age >= 0 ? Mathf.Repeat(time, 1) : Mathf.Clamp01(time);
                view.enabled = age >= 0 && (film.loop && age < cast.Spell.duration || time <= 1);
                view.sortingOrder = film.loop ? 9 : 760;
                view.color = new Color(1, 1, 1, film.loop ? .64f : 1);
                view.sprite = frames[Mathf.Min(frames.Length - 1, (int)(phase * frames.Length))];
            }
            var inactive = new List<Arena.Cast>();
            foreach (var entry in spellFigures)
                if (arena.Elapsed >= entry.Key.Until) inactive.Add(entry.Key);
            foreach (var key in inactive)
            {
                Destroy(spellFigures[key].gameObject);
                spellFigures.Remove(key);
            }
        }

        Sprite[] GetSpellFrames(SpellFilm film)
        {
            if (spellFrames.TryGetValue(film.key, out var frames)) return frames;
            var atlas = Need<Texture2D>("Deck/Spells/" + film.key);
            frames = new Sprite[film.count];
            for (int i = 0; i < frames.Length; i++)
            {
                var rect = new Rect(i % film.cols * film.tile, atlas.height - (i / film.cols + 1) * film.tile, film.tile, film.tile);
                frames[i] = Sprite.Create(atlas, rect, new Vector2(.5f, film.anchorY), PixelsPerUnit * film.tile / film.view,
                    0, SpriteMeshType.FullRect);
            }
            spellFrames.Add(film.key, frames);
            return frames;
        }

        IEnumerator CaptureReviewFrame()
        {
            reviewCapturing = true;
            yield return new WaitForEndOfFrame();
            var image = ScreenCapture.CaptureScreenshotAsTexture();
            File.WriteAllBytes(Path.Combine(reviewDirectory, $"frame-{reviewFrame:D4}.jpg"), image.EncodeToJPG(91));
            Destroy(image);
            if (reviewWindows != null)
            {
                foreach (var shot in reviewWindows)
                    if (reviewFrame >= shot.begin && reviewFrame <= shot.end) CaptureDetail(shot);
            }
            foreach (var actor in arena.Actors)
            {
                if (actor.Fort) continue;
                var rig = rigs[actor.Id];
                var a = rig.Ankles;
                var g = rig.Ground;
                var support = rig.Support;
                var heading = actor.AttackAge < 0 ? actor.Direction : actor.Aim;
                reviewLog.WriteLine(FormattableString.Invariant(
                    $"{reviewFrame},{actor.Id},{actor.Team},{actor.Card},{actor.Position.X:F3},{actor.Position.Y:F3},{heading.X:F3},{heading.Y:F3},{(actor.Walking ? 1 : 0)},{actor.AttackAge:F3},{(actor.Released ? 1 : 0)},{actor.Target?.Id ?? 0},{actor.HP:F0},{arena.Hits},{a[0].x:F3},{-a[0].y:F3},{a[1].x:F3},{-a[1].y:F3},{(support[0] ? 1 : 0)},{(support[1] ? 1 : 0)},{(a[0] - g[0]).magnitude:F4},{(a[1] - g[1]).magnitude:F4}"));
            }
            reviewFrame++;
            if (reviewFrame >= 720)
            {
                reviewLog.Dispose();
                reviewLog = null;
                Application.Quit(0);
                yield break;
            }
            reviewCapturing = false;
        }

        void CaptureDetail(ReviewWindow shot)
        {
            Rect rect = fieldCamera.rect;
            Vector3 position = fieldCamera.transform.position;
            float size = fieldCamera.orthographicSize;
            var target = RenderTexture.active;
            try
            {
                fieldCamera.rect = new Rect(0, 0, 1, 1);
                fieldCamera.transform.position = World(new P(shot.x, shot.y)) + Vector3.back * 10;
                fieldCamera.orthographicSize = shot.span / PixelsPerUnit / 2;
                fieldCamera.targetTexture = reviewSurface;
                fieldCamera.Render();
                RenderTexture.active = reviewSurface;
                reviewPixels.ReadPixels(new Rect(0, 0, reviewSurface.width, reviewSurface.height), 0, 0, false);
                File.WriteAllBytes(Path.Combine(reviewDirectory, $"detail-{shot.begin:D4}-{reviewFrame:D4}.jpg"),
                    reviewPixels.EncodeToJPG(94));
            }
            finally
            {
                fieldCamera.targetTexture = null;
                fieldCamera.rect = rect;
                fieldCamera.transform.position = position;
                fieldCamera.orthographicSize = size;
                RenderTexture.active = target;
            }
        }

        void Measure()
        {
            if (Time.realtimeSinceStartup - began < 2) return;
            frameTimes[frameIndex] = Time.unscaledDeltaTime * 1000;
            frameIndex = (frameIndex + 1) % frameTimes.Length;
            samples = Mathf.Min(samples + 1, frameTimes.Length);
            if (Time.realtimeSinceStartup < reportAt) return;
            reportAt = Time.realtimeSinceStartup + .4f;
            Array.Copy(frameTimes, sortedTimes, samples);
            Array.Sort(sortedTimes, 0, samples);
            float sum = 0;
            for (int i = 0; i < samples; i++) sum += sortedTimes[i];
            mean = sum / samples;
            percentile = sortedTimes[Mathf.Clamp((int)Mathf.Ceil(samples * .95f) - 1, 0, samples - 1)];
            if (!automation || arena.Elapsed < 15) return;
            string log = $"{{\"averageMs\":{mean.ToString("F3", System.Globalization.CultureInfo.InvariantCulture)}," +
                $"\"p95Ms\":{percentile.ToString("F3", System.Globalization.CultureInfo.InvariantCulture)}," +
                $"\"shotsAndHits\":{arena.Hits},\"sampleCount\":{samples},\"width\":{Screen.width},\"height\":{Screen.height}}}";
            File.WriteAllText(Path.Combine(Application.dataPath, "..", "unity-benchmark.json"), log);
            automation = false;
            paused = true;
            StartCoroutine(CaptureAndFinish());
        }

        IEnumerator CaptureAndFinish()
        {
            yield return new WaitForEndOfFrame();
            var image = ScreenCapture.CaptureScreenshotAsTexture();
            File.WriteAllBytes(Path.Combine(Application.dataPath, "..", "unity-comparison.png"), image.EncodeToPNG());
            Destroy(image);
            yield return new WaitForEndOfFrame();
            Application.Quit(0);
        }

        void OnApplicationQuit()
        {
            reviewLog?.Dispose();
            if (reviewSurface) reviewSurface.Release();
            if (reviewPixels) DestroyImmediate(reviewPixels);
            if (title != null)
            {
                title.font = null;
                label.font = null;
                action.font = null;
                cardLabel.font = null;
            }

            if (font) DestroyImmediate(font);

            // Detach runtime-created sprites before Unity unloads their textures.
            foreach (var figure in figures.Values) figure.sprite = null;
            foreach (var item in arrows) item.sprite = null;
            foreach (var rig in rigs.Values) rig.DetachSprites();
            if (rigArtwork != null)
                foreach (var art in rigArtwork) art.Release();
            if (stringMaterial) DestroyImmediate(stringMaterial);
            if (poses == null) return;
            foreach (var variant in poses)
                foreach (var card in variant)
                    foreach (var sprite in card)
                        if (sprite) DestroyImmediate(sprite);
        }

        void EnsureStyles()
        {
            if (title != null) return;
            title = new GUIStyle(GUI.skin.label) { font = font, fontSize = 19, fontStyle = FontStyle.Bold };
            title.normal.textColor = Gold;
            label = new GUIStyle(GUI.skin.label) { font = font, fontSize = 12, alignment = TextAnchor.MiddleLeft };
            action = new GUIStyle(GUI.skin.button) { font = font, fontSize = 13 };
            cardLabel = new GUIStyle(label) { alignment = TextAnchor.MiddleCenter, fontStyle = FontStyle.Bold };
        }

        static void Fill(Rect rect, Color tint)
        {
            Color old = GUI.color;
            GUI.color = tint;
            GUI.DrawTexture(rect, Texture2D.whiteTexture);
            GUI.color = old;
        }

        void OnGUI()
        {
            if (nativeBoard) return;
            if (arena == null || safe.width < 20) return;
            EnsureStyles();
            Fill(new Rect(0, 0, Screen.width, board.y), Ink);
            Fill(new Rect(0, board.yMax, Screen.width, Screen.height - board.yMax), Ink);
            Fill(new Rect(0, board.y, board.x, board.height), Ink);
            Fill(new Rect(board.xMax, board.y, Screen.width - board.xMax, board.height), Ink);
            GUI.Label(new Rect(board.x, safe.y + 4, board.width, 26), "王城決戦  Unity対戦試作", title);
            GUI.Label(new Rect(board.x, safe.y + 29, board.width, 20),
                $"{arena.Elapsed:0.0} 秒　{(samples > 0 ? $"{mean:0.0} ms  p95 {percentile:0.0} ms" : "計測中")}", label);
            foreach (var actor in arena.Actors)
            {
                if (!actor.Alive) continue;
                float x = board.x + actor.Position.X / Arena.Width * board.width;
                float y = board.y + actor.Position.Y / Arena.Height * board.height + 4;
                float w = actor.Fort ? 32 : 15;
                Fill(new Rect(x - w / 2, y, w, 4), Ink);
                Fill(new Rect(x - w / 2 + 1, y + 1, (w - 2) * actor.HP / actor.MaxHP, 2), actor.Team == 0 ? Good : Red);
            }
            float unit = (board.width - 8) / 3;
            for (int i = 0; i < cards.Length; i++)
            {
                var rect = new Rect(board.x + i * (unit + 4), board.yMax + 6, unit, 63);
                Fill(rect, picked == i ? Good : Gold);
                var art = new Rect(rect.x + 1, rect.y + 1, rect.width - 2, rect.height - 15);
                GUI.DrawTexture(art, portraits[i], ScaleMode.ScaleAndCrop);
                Fill(new Rect(rect.x + 1, rect.yMax - 17, rect.width - 2, 16), Ink);
                GUI.Label(new Rect(rect.x + 1, rect.yMax - 19, rect.width - 2, 18), cards[i].name, cardLabel);
                if (GUI.Button(rect, GUIContent.none, GUIStyle.none)) picked = picked == i ? -1 : i;
            }
            string motion = mode == 2 ? "ボーン＋IK" : mode == 1 ? "変更前" : "旧モーション";
            if (GUI.Button(new Rect(board.x, board.yMax + 75, unit, 27), motion, action)) mode = (mode + 2) % 3;
            if (GUI.Button(new Rect(board.x + unit + 4, board.yMax + 75, unit, 27), paused ? "再開" : "一時停止", action)) paused = !paused;
            if (GUI.Button(new Rect(board.x + 2 * (unit + 4), board.yMax + 75, unit, 27), "最初から", action)) ResetMatch();
            if (picked >= 0) GUI.Label(new Rect(board.x, board.yMax + 103, board.width, 19), "自陣をタップして配置", label);
        }
    }
}
