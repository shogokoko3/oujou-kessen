using UnityEngine;
using UnityEngine.UI;
using System.Collections.Generic;

namespace Oujou.Comparison
{
    internal static class MenuWidgets
    {
        public static readonly Color Ink = new Color32(10, 17, 29, 255);
        public static readonly Color Slab = new Color32(19, 31, 48, 255);
        public static readonly Color Line = new Color32(52, 70, 93, 255);
        public static readonly Color Ivory = new Color32(248, 239, 217, 255);
        public static readonly Color Muted = new Color32(194, 209, 226, 255);
        public static readonly Color Gold = new Color32(219, 179, 114, 255);
        public static readonly Color Mint = new Color32(104, 220, 216, 255);
        public static readonly Color Copper = new Color32(244, 149, 125, 255);
        static readonly Dictionary<string, Texture2D> roles = new Dictionary<string, Texture2D>();
        static Sprite buttonSurface;

        public static Color Tier(string rarity) => rarity switch
        {
            "LE" => new Color32(220, 159, 248, 255),
            "GR" => new Color32(246, 206, 115, 255),
            "SR" => new Color32(179, 210, 238, 255),
            _ => new Color32(207, 153, 114, 255)
        };

        public static RectTransform Rect(Transform parent, string name, float x0, float y0, float x1, float y1)
        {
            var rect = new GameObject(name, typeof(RectTransform)).GetComponent<RectTransform>();
            rect.SetParent(parent, false);
            rect.anchorMin = new Vector2(x0, y0);
            rect.anchorMax = new Vector2(x1, y1);
            rect.offsetMin = rect.offsetMax = Vector2.zero;
            return rect;
        }

        public static Image Box(Transform parent, string name, float x0, float y0, float x1, float y1, Color color)
        {
            var image = Rect(parent, name, x0, y0, x1, y1).gameObject.AddComponent<Image>();
            image.color = color;
            image.raycastTarget = false;
            return image;
        }

        public static RawImage Art(Transform parent, string name, float x0, float y0, float x1, float y1,
            Texture texture, bool crop = true)
        {
            var image = Rect(parent, name, x0, y0, x1, y1).gameObject.AddComponent<RawImage>();
            image.texture = texture;
            image.raycastTarget = false;
            if (crop)
            {
                var guide = image.gameObject.AddComponent<CanvasArt>();
                guide.image = image;
                guide.Render();
            }
            return image;
        }

        public static Text Label(Font font, Transform parent, string copy, float x0, float y0, float x1, float y1, int size,
            Color color, TextAnchor align = TextAnchor.MiddleCenter, bool bold = false)
        {
            var label = Rect(parent, copy, x0, y0, x1, y1).gameObject.AddComponent<Text>();
            label.font = font;
            label.text = copy;
            label.fontSize = size;
            // The bundled face already has medium weight and stays sharp at card sizes.
            label.fontStyle = bold && font.name != "OujouSansJP" ? FontStyle.Bold : FontStyle.Normal;
            label.resizeTextForBestFit = true;
            label.resizeTextMinSize = Mathf.Max(9, Mathf.RoundToInt(size * .70f));
            label.resizeTextMaxSize = size;
            label.alignment = align;
            label.horizontalOverflow = HorizontalWrapMode.Wrap;
            label.verticalOverflow = VerticalWrapMode.Truncate;
            label.color = color;
            label.raycastTarget = false;
            return label;
        }

        public static Button Button(Transform parent, string name, float x0, float y0, float x1, float y1, Color color)
        {
            var image = Box(parent, name, x0, y0, x1, y1, color);
            image.raycastTarget = true;
            var button = image.gameObject.AddComponent<Button>();
            button.targetGraphic = image;
            return button;
        }

        public static Button Action(Font font, Transform parent, string name, float x0, float y0, float x1, float y1,
            Color surface, Color ink, int size, UnityEngine.Events.UnityAction action)
        {
            var button = Button(parent, name, x0, y0, x1, y1, surface);
            button.image.sprite = ButtonSurface();
            button.image.type = Image.Type.Sliced;
            Label(font, button.transform, name, .015f, .03f, .985f, .97f, size, ink, bold: true);
            button.onClick.AddListener(action);
            return button;
        }

        static Sprite ButtonSurface()
        {
            if (buttonSurface) return buttonSurface;
            const int size = 28, border = 8;
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, false);
            texture.wrapMode = TextureWrapMode.Clamp;
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
                for (int x = 0; x < size; x++)
                {
                    var corner = new Vector2(Mathf.Abs(x + .5f - size / 2f), Mathf.Abs(y + .5f - size / 2f));
                    float edge = border - Vector2.Max(corner - Vector2.one * (size / 2f - border), Vector2.zero).magnitude;
                    float metal = edge < 1.5f ? 1 : Mathf.Lerp(.77f, .98f, y / (size - 1f));
                    pixels[y * size + x] = new Color(metal, metal, metal, Mathf.Clamp01(edge + .35f));
                }
            texture.SetPixels(pixels);
            texture.Apply(false, true);
            buttonSurface = Sprite.Create(texture, new UnityEngine.Rect(0, 0, size, size), new Vector2(.5f, .5f),
                100, 0, SpriteMeshType.FullRect, Vector4.one * border);
            return buttonSurface;
        }

        public static void Inset(RectTransform rect, float gap)
        {
            rect.offsetMin = Vector2.one * gap;
            rect.offsetMax = -Vector2.one * gap;
        }

        public static void Clear(Transform root)
        {
            for (int i = root.childCount - 1; i >= 0; i--)
            {
                var child = root.GetChild(i).gameObject;
                child.SetActive(false);
                Object.Destroy(child);
            }
        }

        public sealed class CardTile
        {
            public Button button;
            public RawImage art;
            public Text name, mana, level, role;
            public Image meter;
            RawImage roleIcon;

            public static CardTile Create(Font font, Transform parent, string title, float x0, float y0, float x1, float y1, bool info = true)
            {
                var result = new CardTile();
                result.button = Button(parent, title, x0, y0, x1, y1, Line);
                var body = Box(result.button.transform, "カード面", 0, 0, 1, 1, Slab);
                Inset(body.rectTransform, 2);
                result.art = Art(body.transform, "カードイラスト", 0, info ? .39f : .25f, 1, 1, null);
                result.name = Label(font, body.transform, "", .025f, info ? .147f : .025f, .975f,
                    info ? .392f : .251f, info ? 15 : 14, Ivory, bold: true);
                result.name.verticalOverflow = VerticalWrapMode.Overflow;
                var manaBadge = Box(body.transform, "マナ枠", .04f, .71f, .36f, .965f, new Color32(51, 36, 93, 244));
                result.mana = Label(font, manaBadge.transform, "", 0, 0, 1, 1, 18, Ivory, bold: true);
                // A short deck slot can be shorter than the font's full line box.
                result.mana.resizeTextForBestFit = false;
                result.mana.verticalOverflow = VerticalWrapMode.Overflow;
                result.mana.horizontalOverflow = HorizontalWrapMode.Overflow;
                var levelBadge = Box(body.transform, "レベル枠", .57f, .735f, .96f, .954f, new Color32(9, 18, 32, 223));
                result.level = Label(font, levelBadge.transform, "", 0, 0, 1, 1, 12, Ivory, bold: true);
                result.role = Label(font, body.transform, "", .06f, .019f, .94f, .147f, 11, Muted);
                result.role.verticalOverflow = VerticalWrapMode.Overflow;
                result.role.gameObject.SetActive(info);
                result.roleIcon = Art(body.transform, "役割アイコン", .20f, .036f, .37f, .163f, null, false);
                result.roleIcon.gameObject.SetActive(false);
                var baseMeter = Box(body.transform, "使用可能まで", .04f, .251f, .96f, .314f, new Color32(21, 18, 32, 245));
                result.meter = Box(baseMeter.transform, "使用可能マナ", 0, 0, 1, 1, new Color32(150, 106, 238, 246));
                baseMeter.gameObject.SetActive(!info);
                return result;
            }

            public void Set(DeckCard card, Texture texture, int lv, string roleText = null)
            {
                art.texture = texture;
                art.GetComponent<CanvasArt>().Render();
                name.text = card.name;
                mana.text = card.cost.ToString();
                level.transform.parent.gameObject.SetActive(lv > 0);
                level.text = lv > 0 ? "Lv" + lv : "";
                role.text = roleText ?? card.role;
                Texture2D icon = null;
                if (role.gameObject.activeSelf && role.text == card.role && !string.IsNullOrEmpty(card.role))
                {
                    if (!roles.TryGetValue(card.role, out icon))
                    {
                        icon = Resources.Load<Texture2D>("Comparison/Deck/Roles/" + card.role);
                        roles.Add(card.role, icon);
                    }
                }
                roleIcon.texture = icon;
                roleIcon.gameObject.SetActive(icon != null);
                role.rectTransform.anchorMin = new Vector2(icon ? .37f : .06f, .019f);
                button.image.color = Tier(card.rarity);
            }

            public void Readiness(float fill)
            {
                meter.rectTransform.anchorMax = new Vector2(Mathf.Clamp01(fill), 1);
                meter.color = fill >= 1 ? Mint : new Color32(150, 106, 238, 246);
                art.color = fill >= 1 ? Color.white : new Color(.58f, .60f, .68f, 1);
                name.color = fill >= 1 ? Ivory : Muted;
            }
        }
    }
}
