import { describe, expect, it } from 'vitest';

import {
  isPaymentPlanAmountAllowed,
  PAYMENT_PLAN_MAX_AMOUNT,
  PAYMENT_PLAN_MAX_PERCENT,
  paymentPlanColWidthClass,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-table/payment-plan-table-layout';

describe('payment plan table layout', () => {
  it('caps percent at 100 and amount at 999.999.999', () => {
    expect(PAYMENT_PLAN_MAX_PERCENT).toBe(100);
    expect(PAYMENT_PLAN_MAX_AMOUNT).toBe(999_999_999);
  });

  it('allows empty or in-range amounts and rejects above the cap', () => {
    expect(isPaymentPlanAmountAllowed(undefined)).toBe(true);
    expect(isPaymentPlanAmountAllowed(999_999_999)).toBe(true);
    expect(isPaymentPlanAmountAllowed(1_000_000_000)).toBe(false);
  });

  it('keeps reserved columns at a fixed minimum width', () => {
    expect(paymentPlanColWidthClass('concept')).toBe('min-w-45');
    expect(paymentPlanColWidthClass('total')).toBe('min-w-35');
    expect(paymentPlanColWidthClass('actions')).toBe('min-w-16');
  });

  it('gives every hito column the same minimum width regardless of basis', () => {
    // Same width on purpose: the header (Input + toggle + delete) can't be
    // narrower than ~140px, so a column can't be narrower than its header.
    // min-w (not w) so the table overflows into scroll instead of being
    // compressed below that floor.
    expect(paymentPlanColWidthClass('col-a')).toBe('min-w-35');
    expect(paymentPlanColWidthClass('col-b')).toBe('min-w-35');
  });
});
