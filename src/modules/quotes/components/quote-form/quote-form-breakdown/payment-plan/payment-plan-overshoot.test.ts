import { describe, expect, it } from 'vitest';

import {
  emptyPaymentPlanColumn,
  emptyPaymentPlanRow,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';
import {
  overshootingRows,
  rowOvershoot,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-overshoot';

describe('rowOvershoot', () => {
  it('is false when cells sum under the row total', () => {
    const columns = [emptyPaymentPlanColumn({ key: 'a', basis: 'percent' })];
    const row = emptyPaymentPlanRow({
      total: 1000,
      cells: { a: { percent: 80, amount: null } },
    });
    expect(rowOvershoot(row, columns)).toBe(false);
  });

  it('is true when percent cells sum over 100%', () => {
    const columns = [
      emptyPaymentPlanColumn({ key: 'a', basis: 'percent' }),
      emptyPaymentPlanColumn({ key: 'b', basis: 'percent' }),
    ];
    const row = emptyPaymentPlanRow({
      total: 1000,
      cells: {
        a: { percent: 80, amount: null },
        b: { percent: 80, amount: null },
      },
    });
    expect(rowOvershoot(row, columns)).toBe(true);
  });

  it('is true when mixed-basis resolved amounts exceed the row total', () => {
    const columns = [
      emptyPaymentPlanColumn({ key: 'a', basis: 'percent' }),
      emptyPaymentPlanColumn({ key: 'b', basis: 'amount' }),
    ];
    const row = emptyPaymentPlanRow({
      total: 1000,
      cells: {
        a: { percent: 50, amount: null },
        b: { percent: null, amount: 700 },
      },
    });
    expect(rowOvershoot(row, columns)).toBe(true);
  });

  it('is false when the row total is zero and no cells contribute', () => {
    const columns = [emptyPaymentPlanColumn({ key: 'a', basis: 'percent' })];
    const row = emptyPaymentPlanRow({ total: 0, cells: {} });
    expect(rowOvershoot(row, columns)).toBe(false);
  });

  it('is true when the row total is zero but an amount cell is positive', () => {
    const columns = [emptyPaymentPlanColumn({ key: 'a', basis: 'amount' })];
    const row = emptyPaymentPlanRow({
      total: 0,
      cells: { a: { percent: null, amount: 100 } },
    });
    expect(rowOvershoot(row, columns)).toBe(true);
  });
});

describe('overshootingRows', () => {
  it('returns only the keys of rows that overshoot', () => {
    const columns = [emptyPaymentPlanColumn({ key: 'a', basis: 'percent' })];
    const okRow = emptyPaymentPlanRow({
      key: 'ok',
      total: 1000,
      cells: { a: { percent: 50, amount: null } },
    });
    const badRow = emptyPaymentPlanRow({
      key: 'bad',
      total: 1000,
      cells: { a: { percent: 150, amount: null } },
    });
    expect(overshootingRows([okRow, badRow], columns)).toEqual(['bad']);
  });
});
