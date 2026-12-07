using UnityEngine;
using UnityEngine.EventSystems;

namespace Oujou.Comparison
{
    public sealed class CardPlacementInput : MonoBehaviour, IBeginDragHandler, IDragHandler, IEndDragHandler, IPointerClickHandler
    {
        public GameShell shell;
        public int card = -1;

        public void OnBeginDrag(PointerEventData eventData)
        {
            if (card < 0) return;
            eventData.eligibleForClick = false;
            shell.SelectForDrag(card, eventData.position);
        }

        public void OnDrag(PointerEventData eventData)
        {
            if (card >= 0) shell.UpdateDrag(eventData.position);
        }
        public void OnEndDrag(PointerEventData eventData)
        {
            if (card >= 0) shell.EndDrag(eventData.position);
        }

        public void OnPointerClick(PointerEventData eventData)
        {
            if (card < 0) shell.PlaceAt(eventData.position);
        }
    }
}
