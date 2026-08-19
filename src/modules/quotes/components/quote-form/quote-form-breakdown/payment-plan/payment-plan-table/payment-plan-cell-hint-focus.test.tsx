// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { PaymentPlanCellHint } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-table/payment-plan-cell-hint';

afterEach(() => {
  cleanup();
});

/**
 * Regression: `shouldShowPaymentPlanCellHint` flips true -> false as the
 * user types (an empty cell shows the hint; a filled one doesn't). The old
 * implementation returned bare `children` when the hint was hidden and a
 * `<Tooltip>`-wrapped tree when it was shown — two different element
 * shapes, so React unmounted/remounted the input on every keystroke that
 * crossed that boundary, dropping focus mid-typing.
 */
describe('PaymentPlanCellHint focus stability', () => {
  it('keeps the same input mounted (focus preserved) when the hint condition flips', () => {
    function Wrapper({ remaining }: { remaining: number }) {
      return (
        <PaymentPlanCellHint
          basis="percent"
          cell={{ percent: remaining === 100 ? null : 5, amount: null }}
          remaining={remaining}
        >
          <input aria-label="Porcentaje" />
        </PaymentPlanCellHint>
      );
    }

    // remaining=100 + cell.percent=null -> hint shown (empty cell)
    const { rerender } = render(<Wrapper remaining={100} />);
    const input = screen.getByLabelText('Porcentaje');
    input.focus();
    expect(document.activeElement).toBe(input);

    // remaining=95 + cell.percent=5 -> hint hidden (cell now filled, no overshoot)
    fireEvent.change(input, { target: { value: '5' } });
    rerender(<Wrapper remaining={95} />);

    expect(document.activeElement).toBe(screen.getByLabelText('Porcentaje'));
  });
});
