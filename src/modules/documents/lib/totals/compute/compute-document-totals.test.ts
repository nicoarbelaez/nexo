import { describe, expect, it } from 'vitest';

import { computeDocumentTotals } from '@/modules/documents/lib/totals/compute/compute-document-totals';

describe('computeDocumentTotals', () => {
  it('sums line totals and withholdings with no item discounts', () => {
    const result = computeDocumentTotals({
      lines: [
        {
          gross: 1_000_000,
          lineSubtotal: 1_000_000,
          taxAmount: 190_000,
          withholdingAmount: 40_000,
          lineTotal: 1_190_000,
        },
        {
          gross: 200_000,
          lineSubtotal: 200_000,
          taxAmount: 38_000,
          withholdingAmount: 0,
          lineTotal: 238_000,
        },
      ],
    });

    expect(result).toEqual({
      subtotal: 1_200_000,
      discountTotal: 0,
      taxTotal: 228_000,
      withholdingTotal: 40_000,
      total: 1_428_000 - 40_000,
    });
  });

  it('derives discountTotal from the sum of per-item discounts (gross - lineSubtotal)', () => {
    const result = computeDocumentTotals({
      lines: [
        {
          // 1_000_000 gross, 10% item discount -> 900_000 subtotal, IVA 19% on 900_000 = 171_000
          gross: 1_000_000,
          lineSubtotal: 900_000,
          taxAmount: 171_000,
          withholdingAmount: 0,
          lineTotal: 1_071_000,
        },
      ],
    });

    expect(result.subtotal).toBe(900_000);
    expect(result.discountTotal).toBe(100_000);
    expect(result.taxTotal).toBe(171_000);
    expect(result.total).toBe(1_071_000);
  });

  it('sums discounts across multiple lines with different discount rates', () => {
    const result = computeDocumentTotals({
      lines: [
        {
          gross: 1_000_000,
          lineSubtotal: 900_000,
          taxAmount: 171_000,
          withholdingAmount: 0,
          lineTotal: 1_071_000,
        },
        {
          gross: 500_000,
          lineSubtotal: 500_000,
          taxAmount: 95_000,
          withholdingAmount: 0,
          lineTotal: 595_000,
        },
      ],
    });

    expect(result.subtotal).toBe(1_400_000);
    expect(result.discountTotal).toBe(100_000);
    expect(result.taxTotal).toBe(266_000);
    expect(result.total).toBe(1_071_000 + 595_000);
  });

  it('returns zeros for empty lines', () => {
    expect(computeDocumentTotals({ lines: [] })).toEqual({
      subtotal: 0,
      discountTotal: 0,
      taxTotal: 0,
      withholdingTotal: 0,
      total: 0,
    });
  });
});
