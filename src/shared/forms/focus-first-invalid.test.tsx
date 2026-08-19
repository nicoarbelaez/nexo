// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { focusFirstInvalidControl } from '@/shared/forms/focus-first-invalid';

afterEach(() => {
  cleanup();
});

describe('focusFirstInvalidControl', () => {
  it('focuses the first aria-invalid control', () => {
    render(
      <form>
        <input aria-label="Nombre" />
        <input aria-label="Precio" aria-invalid="true" />
        <input aria-label="Cantidad" aria-invalid="true" />
      </form>,
    );

    focusFirstInvalidControl();

    expect(screen.getByLabelText('Precio')).toBe(document.activeElement);
  });

  it('re-focuses a control that already has focus so listeners fire', () => {
    render(<input aria-label="Precio" aria-invalid="true" />);
    const input = screen.getByLabelText('Precio');
    input.focus();

    focusFirstInvalidControl();

    expect(input).toBe(document.activeElement);
  });

  it('does nothing when every control is valid', () => {
    render(<input aria-label="Nombre" />);
    const previous = document.activeElement;

    focusFirstInvalidControl();

    expect(document.activeElement).toBe(previous);
  });
});
