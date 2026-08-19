'use client';

import { useEffect, type RefObject } from 'react';

const DRAG_THRESHOLD_PX = 4;

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(
    target.closest('input, textarea, button, select, a, [contenteditable="true"], [role="slider"]'),
  );
}

export type DragToScrollOptions = {
  /** Scroll axis to pan. Default `'x'`. */
  axis?: 'x' | 'y';
};

/**
 * Wires mouse-drag-to-scroll panning onto `element`. Pure DOM function — no
 * React dependency — so it's reusable outside hooks too (imperative refs,
 * non-React widgets). `useDragToScroll` below is the React adapter.
 *
 * - Only `pointerType === 'mouse'` pans; touch/pen keep native scrolling
 *   (momentum, battery-friendly) untouched — this is a desktop affordance.
 * - A drag starting on an interactive control (input, button, link, …)
 *   never pans, so clicking/typing inside a draggable region still works.
 * - A small movement threshold keeps a plain click from being read as a
 *   drag; once that threshold is crossed, the trailing `click` is
 *   swallowed so a drag-release doesn't also fire a row/button click.
 * - Once that threshold is crossed, `document.body` gets `user-select:
 *   none` (restored on release) and any in-progress text selection is
 *   cleared — otherwise the browser's native "drag to select text"
 *   kicks in over the same gesture and highlights cell content while
 *   panning.
 * - The `grab` cursor (and dragging itself) only activates when `element`
 *   actually overflows on `axis` — re-checked on every hover (mouse
 *   `pointermove` while not dragging), so it stays correct as rows/columns
 *   are added or removed without needing a resize/mutation observer.
 */
export function bindDragToScroll(
  element: HTMLElement,
  options: DragToScrollOptions = {},
): () => void {
  const axis = options.axis ?? 'x';
  let dragging = false;
  let moved = false;
  let startPos = 0;
  let startScroll = 0;
  let previousBodyUserSelect = '';

  function pos(event: PointerEvent): number {
    return axis === 'x' ? event.clientX : event.clientY;
  }
  function scrollPos(): number {
    return axis === 'x' ? element.scrollLeft : element.scrollTop;
  }
  function setScrollPos(value: number): void {
    if (axis === 'x') element.scrollLeft = value;
    else element.scrollTop = value;
  }
  function isOverflowing(): boolean {
    return axis === 'x'
      ? element.scrollWidth > element.clientWidth
      : element.scrollHeight > element.clientHeight;
  }
  /** Nothing to grab when content doesn't overflow — no grab affordance, no drag. */
  function updateIdleCursor(): void {
    element.style.cursor = isOverflowing() ? 'grab' : '';
  }

  function suppressNextClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  function onPointerDown(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    if (isInteractiveTarget(event.target)) return;
    if (!isOverflowing()) return;
    dragging = true;
    moved = false;
    startPos = pos(event);
    startScroll = scrollPos();
    // Rare browser races can reject an already-released pointer id — never
    // let that throw out of an event handler.
    try {
      element.setPointerCapture(event.pointerId);
    } catch {
      // ignore — panning still works without capture, just less robust
      // against the pointer leaving `element` mid-drag.
    }
  }

  function onPointerMove(event: PointerEvent): void {
    if (!dragging) {
      if (event.pointerType === 'mouse') updateIdleCursor();
      return;
    }
    const delta = pos(event) - startPos;
    if (!moved && Math.abs(delta) < DRAG_THRESHOLD_PX) return;
    if (!moved) {
      // Crossing the threshold: this is a drag, not a click — stop the
      // browser's default text-selection drag and drop any selection that
      // may have started between pointerdown and here.
      previousBodyUserSelect = document.body.style.userSelect;
      document.body.style.userSelect = 'none';
      window.getSelection?.()?.removeAllRanges();
    }
    moved = true;
    element.style.cursor = 'grabbing';
    setScrollPos(startScroll - delta);
  }

  function endDrag(event: PointerEvent): void {
    if (!dragging) return;
    dragging = false;
    updateIdleCursor();
    if (element.hasPointerCapture(event.pointerId)) {
      element.releasePointerCapture(event.pointerId);
    }
    if (moved) {
      document.body.style.userSelect = previousBodyUserSelect;
      element.addEventListener('click', suppressNextClick, {
        capture: true,
        once: true,
      });
    }
  }

  updateIdleCursor();
  element.addEventListener('pointerdown', onPointerDown);
  element.addEventListener('pointermove', onPointerMove);
  element.addEventListener('pointerup', endDrag);
  element.addEventListener('pointercancel', endDrag);

  return () => {
    element.removeEventListener('pointerdown', onPointerDown);
    element.removeEventListener('pointermove', onPointerMove);
    element.removeEventListener('pointerup', endDrag);
    element.removeEventListener('pointercancel', endDrag);
    element.removeEventListener('click', suppressNextClick, true);
    element.style.cursor = '';
    if (moved) document.body.style.userSelect = previousBodyUserSelect;
  };
}

/**
 * React adapter for {@link bindDragToScroll}. Attach `elementRef` to any
 * scrollable element (`overflow-x-auto` / `overflow-auto`) to make it
 * draggable with the mouse:
 *
 * ```tsx
 * const scrollRef = useRef<HTMLDivElement>(null);
 * useDragToScroll(scrollRef);
 * return <div ref={scrollRef} className="overflow-x-auto">…</div>;
 * ```
 */
export function useDragToScroll<T extends HTMLElement>(
  elementRef: RefObject<T | null>,
  options: DragToScrollOptions & { disabled?: boolean } = {},
): void {
  const { axis, disabled } = options;
  useEffect(() => {
    const el = elementRef.current;
    if (!el || disabled) return;
    return bindDragToScroll(el, { axis });
  }, [elementRef, axis, disabled]);
}
