import { describe, expect, it } from 'vitest';

import {
  paymentPlanColumnSum,
  paymentPlanHitoColumnsGrandTotal,
  paymentPlanRowsTotalSum,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-sums';
import {
  emptyPaymentPlanColumn,
  emptyPaymentPlanRow,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';

describe('paymentPlanColumnSum', () => {
  it('sums the resolved amount of a percent column across rows', () => {
    const column = emptyPaymentPlanColumn({ key: 'col-1', basis: 'percent' });
    const rows = [
      emptyPaymentPlanRow({
        total: 1000,
        cells: { 'col-1': { percent: 50, amount: null } },
      }),
      emptyPaymentPlanRow({
        total: 2000,
        cells: { 'col-1': { percent: 10, amount: null } },
      }),
    ];
    expect(paymentPlanColumnSum(rows, column)).toBe(500 + 200);
  });

  it('sums a fixed-amount column ignoring row total', () => {
    const column = emptyPaymentPlanColumn({ key: 'col-1', basis: 'amount' });
    const rows = [
      emptyPaymentPlanRow({ cells: { 'col-1': { percent: null, amount: 300 } } }),
      emptyPaymentPlanRow({ cells: { 'col-1': { percent: null, amount: 700 } } }),
    ];
    expect(paymentPlanColumnSum(rows, column)).toBe(1000);
  });

  it('treats a missing cell as zero', () => {
    const column = emptyPaymentPlanColumn({ key: 'col-1', basis: 'amount' });
    const rows = [emptyPaymentPlanRow({ cells: {} })];
    expect(paymentPlanColumnSum(rows, column)).toBe(0);
  });
});

describe('paymentPlanHitoColumnsGrandTotal', () => {
  it('sums every hito column together (money actually allocated across all hitos)', () => {
    const columns = [
      emptyPaymentPlanColumn({ key: 'a', basis: 'amount' }),
      emptyPaymentPlanColumn({ key: 'b', basis: 'amount' }),
    ];
    const rows = [
      emptyPaymentPlanRow({
        cells: {
          a: { percent: null, amount: 500 },
          b: { percent: null, amount: 59_000 },
        },
      }),
    ];
    expect(paymentPlanHitoColumnsGrandTotal(rows, columns)).toBe(59_500);
  });

  it('returns 0 for no columns', () => {
    expect(paymentPlanHitoColumnsGrandTotal([], [])).toBe(0);
  });

  it('adds contributions from every row, not just one', () => {
    const columns = [emptyPaymentPlanColumn({ key: 'a', basis: 'amount' })];
    const rows = [
      emptyPaymentPlanRow({ cells: { a: { percent: null, amount: 100 } } }),
      emptyPaymentPlanRow({ cells: { a: { percent: null, amount: 250 } } }),
    ];
    expect(paymentPlanHitoColumnsGrandTotal(rows, columns)).toBe(350);
  });
});

describe('paymentPlanRowsTotalSum', () => {
  it('sums every row total', () => {
    const rows = [
      emptyPaymentPlanRow({ total: 100 }),
      emptyPaymentPlanRow({ total: 250 }),
    ];
    expect(paymentPlanRowsTotalSum(rows)).toBe(350);
  });

  it('returns 0 for no rows', () => {
    expect(paymentPlanRowsTotalSum([])).toBe(0);
  });
});
