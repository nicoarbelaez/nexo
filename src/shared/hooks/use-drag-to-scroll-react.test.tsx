// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { useRef } from 'react';

import { useDragToScroll } from '@/shared/hooks/use-drag-to-scroll';

afterEach(() => {
  cleanup();
});

function stubPointerCapture(el: HTMLDivElement) {
  el.setPointerCapture = () => {};
  el.releasePointerCapture = () => {};
  el.hasPointerCapture = () => true;
  // jsdom reports 0/0 for scroll/client size — simulate an overflowing
  // element so panning isn't gated off by the "nothing to grab" check.
  Object.defineProperty(el, 'scrollWidth', { configurable: true, value: 2000 });
  Object.defineProperty(el, 'clientWidth', { configurable: true, value: 500 });
}

function pointerEvent(type: string, clientX: number): PointerEvent {
  return new PointerEvent(type, {
    pointerType: 'mouse',
    button: 0,
    clientX,
    bubbles: true,
    cancelable: true,
  });
}

function DragBox({ disabled = false }: { disabled?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useDragToScroll(ref, { disabled });
  return <div ref={ref} data-testid="box" />;
}

describe('useDragToScroll (React adapter)', () => {
  it('wires drag-to-scroll onto the ref target on mount', () => {
    const { getByTestId } = render(<DragBox />);
    const el = getByTestId('box') as HTMLDivElement;
    stubPointerCapture(el);

    el.dispatchEvent(pointerEvent('pointerdown', 100));
    el.dispatchEvent(pointerEvent('pointermove', 60));

    expect(el.scrollLeft).toBe(40);
  });

  it('does not wire panning when disabled', () => {
    const { getByTestId } = render(<DragBox disabled />);
    const el = getByTestId('box') as HTMLDivElement;
    stubPointerCapture(el);

    el.dispatchEvent(pointerEvent('pointerdown', 100));
    el.dispatchEvent(pointerEvent('pointermove', 40));

    expect(el.scrollLeft).toBe(0);
  });
});
