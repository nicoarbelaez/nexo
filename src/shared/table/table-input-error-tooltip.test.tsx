// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

import { focusFirstInvalidControl } from '@/shared/forms/focus-first-invalid';
import { TableInputErrorTooltip } from '@/shared/table/table-input-error-tooltip';

afterEach(() => {
  cleanup();
});

const UNIT_PRICE_ERROR = 'El valor unitario debe ser mayor a 0.';
const UNIT_PRICE_HINT = 'Usa descuento 100% si no tiene costo';

function renderTooltip(error?: string, hint?: string) {
  render(
    <TableInputErrorTooltip error={error} hint={hint}>
      <input aria-label="Valor" aria-invalid={Boolean(error)} />
    </TableInputErrorTooltip>,
  );
}

describe('TableInputErrorTooltip', () => {
  it('does not show an icon when the cell is valid', () => {
    renderTooltip();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('keeps the message off the row and on an icon trigger', () => {
    renderTooltip(UNIT_PRICE_ERROR, UNIT_PRICE_HINT);

    expect(screen.getByRole('alert').textContent).toContain(UNIT_PRICE_ERROR);
    expect(screen.getByRole('alert').textContent).toContain(UNIT_PRICE_HINT);
    expect(screen.getByRole('button', { name: UNIT_PRICE_ERROR })).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens the popover on trigger click (touch / toggletip)', () => {
    renderTooltip(UNIT_PRICE_ERROR, UNIT_PRICE_HINT);

    fireEvent.click(screen.getByRole('button', { name: UNIT_PRICE_ERROR }));

    const dialog = screen.getByRole('dialog');
    expect(dialog.textContent).toContain(UNIT_PRICE_ERROR);
    expect(dialog.textContent).toContain(UNIT_PRICE_HINT);
  });

  it('opens the popover when the invalid input is focused', () => {
    renderTooltip(UNIT_PRICE_ERROR);

    act(() => {
      screen.getByLabelText('Valor').focus();
    });

    expect(screen.getByRole('dialog').textContent).toContain(UNIT_PRICE_ERROR);
  });

  it('opens when the input is already focused and the error appears', () => {
    const { rerender, container } = render(
      <TableInputErrorTooltip>
        <input aria-label="Valor" />
      </TableInputErrorTooltip>,
    );

    act(() => {
      screen.getByLabelText('Valor').focus();
    });

    rerender(
      <TableInputErrorTooltip error={UNIT_PRICE_ERROR}>
        <input aria-label="Valor" aria-invalid />
      </TableInputErrorTooltip>,
    );

    act(() => {
      focusFirstInvalidControl(container);
    });

    expect(screen.getByRole('dialog').textContent).toContain(UNIT_PRICE_ERROR);
  });
});
