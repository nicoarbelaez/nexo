import { describe, expect, it } from 'vitest';

import { emptyPaymentPlanColumn } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';
import { paymentPlanColumnsSignature } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-table/payment-plan-table';

describe('paymentPlanColumnsSignature', () => {
  it('is stable when only header text changes (key/basis unchanged)', () => {
    const before = [emptyPaymentPlanColumn({ key: 'a', header: 'Al iniciar', basis: 'percent' })];
    const after = [emptyPaymentPlanColumn({ key: 'a', header: 'Renamed', basis: 'percent' })];
    expect(paymentPlanColumnsSignature(before)).toBe(
      paymentPlanColumnsSignature(after),
    );
  });

  it('changes when a column basis changes', () => {
    const before = [emptyPaymentPlanColumn({ key: 'a', header: 'X', basis: 'percent' })];
    const after = [emptyPaymentPlanColumn({ key: 'a', header: 'X', basis: 'amount' })];
    expect(paymentPlanColumnsSignature(before)).not.toBe(
      paymentPlanColumnsSignature(after),
    );
  });

  it('changes when a column is added or removed', () => {
    const one = [emptyPaymentPlanColumn({ key: 'a', basis: 'percent' })];
    const two = [
      emptyPaymentPlanColumn({ key: 'a', basis: 'percent' }),
      emptyPaymentPlanColumn({ key: 'b', basis: 'percent' }),
    ];
    expect(paymentPlanColumnsSignature(one)).not.toBe(
      paymentPlanColumnsSignature(two),
    );
  });
});
