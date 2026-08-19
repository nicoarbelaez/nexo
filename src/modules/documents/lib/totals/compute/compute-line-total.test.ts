import { describe, expect, it } from 'vitest';

import { computeLineTotal } from '@/modules/documents/lib/totals/compute/compute-line-total';

describe('computeLineTotal', () => {
  it('computes subtotal, IVA 19% and lineTotal for a simple line', () => {
    const result = computeLineTotal({
      quantity: 1,
      unitPrice: 1_200_000,
      taxRate: 19,
    });

    expect(result).toEqual({
      gross: 1_200_000,
      lineSubtotal: 1_200_000,
      taxAmount: 228_000,
      withholdingAmount: 0,
      lineTotal: 1_428_000,
    });
  });

  it('applies discount rate before tax', () => {
    const result = computeLineTotal({
      quantity: 2,
      unitPrice: 100_000,
      discountRate: 10,
      taxRate: 19,
    });

    // 200_000 - 10% = 180_000; tax 19% = 34_200
    expect(result.gross).toBe(200_000);
    expect(result.lineSubtotal).toBe(180_000);
    expect(result.taxAmount).toBe(34_200);
    expect(result.lineTotal).toBe(214_200);
  });

  it('applies withholding on discounted subtotal (not added to lineTotal)', () => {
    const result = computeLineTotal({
      quantity: 1,
      unitPrice: 1_000_000,
      taxRate: 19,
      withholdingRate: 4,
    });

    expect(result.lineSubtotal).toBe(1_000_000);
    expect(result.taxAmount).toBe(190_000);
    expect(result.withholdingAmount).toBe(40_000);
    expect(result.lineTotal).toBe(1_190_000);
  });

  it('rounds half-up to integer pesos', () => {
    const result = computeLineTotal({
      quantity: 3,
      unitPrice: 10_000,
      discountRate: 7.5,
      taxRate: 19,
    });

    // 30_000 * 0.925 = 27_750; tax = 5_272.5 → 5_273
    expect(result.lineSubtotal).toBe(27_750);
    expect(result.taxAmount).toBe(5_273);
    expect(result.lineTotal).toBe(33_023);
  });

  it('supports fractional quantity', () => {
    const result = computeLineTotal({
      quantity: 1.5,
      unitPrice: 100_000,
      taxRate: 0,
    });

    expect(result.lineSubtotal).toBe(150_000);
    expect(result.taxAmount).toBe(0);
    expect(result.lineTotal).toBe(150_000);
  });
});
