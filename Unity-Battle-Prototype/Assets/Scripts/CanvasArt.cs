using UnityEngine;
using UnityEngine.UI;

namespace Oujou.Comparison
{
    [ExecuteAlways]
    public sealed class CanvasArt : MonoBehaviour
    {
        public RawImage image;

        void OnEnable() => Render();
        void OnRectTransformDimensionsChange() => Render();

        public void Render()
        {
            if (!image || !image.texture) return;
            Rect rect = image.rectTransform.rect;
            if (rect.width < 1 || rect.height < 1) return;
            float view = rect.width / rect.height;
            float art = image.texture.width / (float)image.texture.height;
            Vector2 extent = new Vector2(Mathf.Min(1, view / art), Mathf.Min(1, art / view));
            image.uvRect = new Rect((Vector2.one - extent) / 2, extent);
        }
    }
}
