// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { bindDragToScroll } from '@/shared/hooks/use-drag-to-scroll';

beforeEach(() => {
  document.body.innerHTML = '';
  document.body.style.userSelect = '';
});

function setOverflowing(el: HTMLDivElement, overflowing: boolean): void {
  Object.defineProperty(el, 'scrollWidth', {
    configurable: true,
    value: overflowing ? 2000 : 500,
  });
  Object.defineProperty(el, 'clientWidth', {
    configurable: true,
    value: 500,
  });
  Object.defineProperty(el, 'scrollHeight', {
    configurable: true,
    value: overflowing ? 2000 : 500,
  });
  Object.defineProperty(el, 'clientHeight', {
    configurable: true,
    value: 500,
  });
}

function makeElement(): HTMLDivElement {
  const el = document.createElement('div');
  // jsdom has no real pointer-capture implementation — stub it like a browser would.
  el.setPointerCapture = vi.fn();
  el.releasePointerCapture = vi.fn();
  el.hasPointerCapture = vi.fn(() => true);
  // Default to overflowing so existing drag-behavior tests don't need to
  // care about the grab-cursor/overflow gating — only the dedicated
  // overflow tests below toggle it.
  setOverflowing(el, true);
  document.body.appendChild(el);
  return el;
}

function pointerEvent(
  type: string,
  init: { clientX: number; pointerType?: string; button?: number },
): PointerEvent {
  return new PointerEvent(type, {
    pointerType: 'mouse',
    button: 0,
    bubbles: true,
    cancelable: true,
    ...init,
  });
}

describe('bindDragToScroll', () => {
  it('pans scrollLeft while dragging with the mouse', () => {
    const el = makeElement();
    const unbind = bindDragToScroll(el);

    el.dispatchEvent(pointerEvent('pointerdown', { clientX: 100 }));
    el.dispatchEvent(pointerEvent('pointermove', { clientX: 70 }));

    expect(el.scrollLeft).toBe(30);

    el.dispatchEvent(pointerEvent('pointerup', { clientX: 70 }));
    unbind();
  });

  it('ignores touch/pen — native scroll stays untouched on mobile', () => {
    const el = makeElement();
    bindDragToScroll(el);

    el.dispatchEvent(pointerEvent('pointerdown', { clientX: 100, pointerType: 'touch' }));
    el.dispatchEvent(pointerEvent('pointermove', { clientX: 40, pointerType: 'touch' }));

    expect(el.scrollLeft).toBe(0);
  });

  it('ignores a drag that starts on an interactive control (input/button/link)', () => {
    const el = makeElement();
    const input = document.createElement('input');
    el.appendChild(input);
    bindDragToScroll(el);

    input.dispatchEvent(pointerEvent('pointerdown', { clientX: 100 }));
    el.dispatchEvent(pointerEvent('pointermove', { clientX: 40 }));

    expect(el.scrollLeft).toBe(0);
  });

  it('does not pan below the drag threshold, so a plain click still works', () => {
    const el = makeElement();
    bindDragToScroll(el);

    el.dispatchEvent(pointerEvent('pointerdown', { clientX: 100 }));
    el.dispatchEvent(pointerEvent('pointermove', { clientX: 98 }));

    expect(el.scrollLeft).toBe(0);
  });

  it('unbind() removes every listener — no panning afterwards', () => {
    const el = makeElement();
    const unbind = bindDragToScroll(el);
    unbind();

    el.dispatchEvent(pointerEvent('pointerdown', { clientX: 100 }));
    el.dispatchEvent(pointerEvent('pointermove', { clientX: 40 }));

    expect(el.scrollLeft).toBe(0);
  });

  it('still pans even if setPointerCapture rejects the pointer id (browser race)', () => {
    const el = makeElement();
    el.setPointerCapture = vi.fn(() => {
      throw new DOMException('No active pointer', 'NotFoundError');
    });
    bindDragToScroll(el);

    expect(() => el.dispatchEvent(pointerEvent('pointerdown', { clientX: 100 }))).not.toThrow();
    el.dispatchEvent(pointerEvent('pointermove', { clientX: 60 }));

    expect(el.scrollLeft).toBe(40);
  });

  it('disables text selection on the body once a drag crosses the threshold', () => {
    const el = makeElement();
    bindDragToScroll(el);

    el.dispatchEvent(pointerEvent('pointerdown', { clientX: 100 }));
    expect(document.body.style.userSelect).toBe(''); // not yet — below threshold
    el.dispatchEvent(pointerEvent('pointermove', { clientX: 70 }));
    expect(document.body.style.userSelect).toBe('none');

    el.dispatchEvent(pointerEvent('pointerup', { clientX: 70 }));
    expect(document.body.style.userSelect).toBe('');
  });

  it('never touches user-select for a plain click (no drag past threshold)', () => {
    const el = makeElement();
    bindDragToScroll(el);

    el.dispatchEvent(pointerEvent('pointerdown', { clientX: 100 }));
    el.dispatchEvent(pointerEvent('pointermove', { clientX: 99 }));
    el.dispatchEvent(pointerEvent('pointerup', { clientX: 99 }));

    expect(document.body.style.userSelect).toBe('');
  });

  it('shows the grab cursor only when the element actually overflows', () => {
    const el = makeElement();
    setOverflowing(el, false);
    bindDragToScroll(el);
    expect(el.style.cursor).toBe('');

    setOverflowing(el, true);
    el.dispatchEvent(pointerEvent('pointermove', { clientX: 0 })); // hover re-checks overflow
    expect(el.style.cursor).toBe('grab');
  });

  it('drops the grab cursor once content no longer overflows', () => {
    const el = makeElement();
    setOverflowing(el, true);
    bindDragToScroll(el);
    expect(el.style.cursor).toBe('grab');

    setOverflowing(el, false);
    el.dispatchEvent(pointerEvent('pointermove', { clientX: 0 }));
    expect(el.style.cursor).toBe('');
  });

  it('never shows grabbing/grab styling for a plain click when not overflowing', () => {
    const el = makeElement();
    setOverflowing(el, false);
    bindDragToScroll(el);

    el.dispatchEvent(pointerEvent('pointerdown', { clientX: 100 }));
    el.dispatchEvent(pointerEvent('pointermove', { clientX: 40 }));
    expect(el.style.cursor).toBe('');
  });

  it('supports the vertical axis via options.axis', () => {
    const el = makeElement();
    bindDragToScroll(el, { axis: 'y' });

    el.dispatchEvent(pointerEvent('pointerdown', { clientX: 0 }));
    el.dispatchEvent(
      new PointerEvent('pointermove', {
        pointerType: 'mouse',
        clientY: -25,
        bubbles: true,
      }),
    );

    expect(el.scrollTop).toBe(25);
    expect(el.scrollLeft).toBe(0);
  });
});
