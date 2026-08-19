import { useRef, type UIEvent } from 'react';

/**
 * Keeps the highlight overlay's scroll position glued to the real (invisible)
 * control's scroll position — otherwise scrolling the textarea/input leaves
 * the styled text behind. Shared by MarkdownHighlightTextarea and
 * MarkdownHighlightInput: setting `scrollTop` on a single-line input is a
 * harmless no-op, so one implementation covers both without branching.
 */
export function useMarkdownHighlightOverlayScroll<T extends HTMLElement>(
  onScroll?: (event: UIEvent<T>) => void,
) {
  const overlayRef = useRef<HTMLDivElement>(null);

  function syncOverlayScroll(event: UIEvent<T>) {
    if (overlayRef.current) {
      overlayRef.current.scrollTop = event.currentTarget.scrollTop;
      overlayRef.current.scrollLeft = event.currentTarget.scrollLeft;
    }
    onScroll?.(event);
  }

  return { overlayRef, syncOverlayScroll };
}
