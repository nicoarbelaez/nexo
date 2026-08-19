import { describe, expect, it } from 'vitest';

import {
  BREAKDOWN_MAX_DISCOUNT_RATE,
  BREAKDOWN_MAX_QUANTITY,
  BREAKDOWN_MAX_UNIT_PRICE,
  breakdownColWidthClass,
  isBreakdownUnitPriceAllowed,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/breakdown/breakdown-table/breakdown-table-layout';

describe('breakdown table layout', () => {
  it('caps quantity at three digits and unit price at 999.999.999', () => {
    expect(BREAKDOWN_MAX_QUANTITY).toBe(999);
    expect(BREAKDOWN_MAX_UNIT_PRICE).toBe(999_999_999);
  });

  it('caps discount rate at 100%', () => {
    expect(BREAKDOWN_MAX_DISCOUNT_RATE).toBe(100);
  });

  it('allows empty or in-range unit prices and rejects above the cap', () => {
    expect(isBreakdownUnitPriceAllowed(undefined)).toBe(true);
    expect(isBreakdownUnitPriceAllowed(999_999_999)).toBe(true);
    expect(isBreakdownUnitPriceAllowed(1_000_000_000)).toBe(false);
  });

  it('gives Concepto a share of the table so it stays readable without extra min-w', () => {
    expect(breakdownColWidthClass('quantity')).toBe('w-20');
    expect(breakdownColWidthClass('taxRate')).toBe('w-20');
    expect(breakdownColWidthClass('discountRate')).toBe('w-20');
    expect(breakdownColWidthClass('unitPrice')).toBe('w-40');
    expect(breakdownColWidthClass('name')).toBe('min-w-0 w-[32%]');
    expect(breakdownColWidthClass('total')).toBeUndefined();
  });
});
