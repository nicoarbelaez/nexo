import { describe, expect, it } from 'vitest';

import {
  emptyPaymentPlanColumn,
  emptyPaymentPlanRow,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';
import {
  paymentPlanReferenceDelta,
  rowAmountRemaining,
  rowPercentRemaining,
  shouldShowPaymentPlanCellHint,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-row-remaining';

describe('rowPercentRemaining', () => {
  it('returns 60 when one of three percent hitos has 40%', () => {
    const columns = [
      emptyPaymentPlanColumn({ key: 'a', basis: 'percent' }),
      emptyPaymentPlanColumn({ key: 'b', basis: 'percent' }),
      emptyPaymentPlanColumn({ key: 'c', basis: 'percent' }),
    ];
    const row = emptyPaymentPlanRow({
      cells: {
        a: { percent: 40, amount: null },
        b: { percent: null, amount: null },
        c: { percent: null, amount: null },
      },
    });

    expect(rowPercentRemaining(row, columns)).toBe(60);
  });
});

describe('rowAmountRemaining', () => {
  it('returns leftover amount for amount hitos', () => {
    const columns = [emptyPaymentPlanColumn({ key: 'a', basis: 'amount' })];
    const row = emptyPaymentPlanRow({
      total: 1000,
      cells: { a: { percent: null, amount: 400 } },
    });

    expect(rowAmountRemaining(row, columns)).toBe(600);
  });
});

describe('shouldShowPaymentPlanCellHint', () => {
  it('shows hint on empty cells when percent remains', () => {
    const cell = { percent: null, amount: null };
    expect(shouldShowPaymentPlanCellHint(cell, 'percent', 60)).toBe(true);
  });

  it('hides hint when row allocation is complete', () => {
    const cell = { percent: null, amount: null };
    expect(shouldShowPaymentPlanCellHint(cell, 'percent', 0)).toBe(false);
  });
});

describe('paymentPlanReferenceDelta', () => {
  it('returns positive delta when plan total is below breakdown', () => {
    expect(paymentPlanReferenceDelta(5000, 3000)).toBe(2000);
  });
});
