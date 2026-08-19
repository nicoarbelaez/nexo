import { describe, expect, it } from 'vitest';

import {
  DocumentItemInputSchema,
  UNIT_PRICE_MUST_BE_POSITIVE,
} from '@/modules/documents/schemas/document/document-item';

describe('DocumentItemInputSchema', () => {
  it('rejects negative quantity, price, tax and discount', () => {
    expect(DocumentItemInputSchema.safeParse({
      name: 'Diseño',
      quantity: -1,
      unitPrice: 1000,
      taxRate: 19,
    }).success).toBe(false);

    expect(DocumentItemInputSchema.safeParse({
      name: 'Diseño',
      quantity: 1,
      unitPrice: -1000,
      taxRate: 19,
    }).success).toBe(false);

    expect(DocumentItemInputSchema.safeParse({
      name: 'Diseño',
      quantity: 1,
      unitPrice: 1000,
      taxRate: -19,
    }).success).toBe(false);

    expect(DocumentItemInputSchema.safeParse({
      name: 'Diseño',
      quantity: 1,
      unitPrice: 1000,
      taxRate: 19,
      discountRate: -5,
    }).success).toBe(false);
  });

  it('rejects zero quantity and empty name', () => {
    expect(DocumentItemInputSchema.safeParse({
      name: '',
      quantity: 1,
      unitPrice: 1000,
      taxRate: 19,
    }).success).toBe(false);

    expect(DocumentItemInputSchema.safeParse({
      name: 'Diseño',
      quantity: 0,
      unitPrice: 1000,
      taxRate: 19,
    }).success).toBe(false);
  });

  it('rejects unitPrice 0 on a priced leaf; 100% discount keeps a positive price', () => {
    const zero = DocumentItemInputSchema.safeParse({
      name: 'Diseño',
      quantity: 1,
      unitPrice: 0,
      taxRate: 19,
    });
    expect(zero.success).toBe(false);
    if (!zero.success) {
      expect(
        zero.error.issues.some(
          (issue) =>
            issue.path.includes('unitPrice') &&
            issue.message === UNIT_PRICE_MUST_BE_POSITIVE,
        ),
      ).toBe(true);
    }

    expect(
      DocumentItemInputSchema.safeParse({
        name: 'Cortesía',
        quantity: 1,
        unitPrice: 1000,
        taxRate: 19,
        discountRate: 100,
      }).success,
    ).toBe(true);
  });

  it('allows unitPrice 0 on group/parent aggregators that have children', () => {
    expect(
      DocumentItemInputSchema.safeParse({
        name: 'Sitio web',
        quantity: 1,
        unitPrice: 0,
        taxRate: 0,
        children: [
          {
            name: 'Diseño',
            quantity: 1,
            unitPrice: 1000,
            taxRate: 19,
          },
        ],
      }).success,
    ).toBe(true);
  });

  it('rejects fractional COP prices, tax over 100, Infinity and huge amounts', () => {
    expect(DocumentItemInputSchema.safeParse({
      name: 'Diseño',
      quantity: 1,
      unitPrice: 10.5,
      taxRate: 19,
    }).success).toBe(false);

    expect(DocumentItemInputSchema.safeParse({
      name: 'Diseño',
      quantity: 1,
      unitPrice: 1000,
      taxRate: 150,
    }).success).toBe(false);

    expect(DocumentItemInputSchema.safeParse({
      name: 'Diseño',
      quantity: 1,
      unitPrice: Number.POSITIVE_INFINITY,
      taxRate: 19,
    }).success).toBe(false);

    expect(DocumentItemInputSchema.safeParse({
      name: 'Diseño',
      quantity: 1,
      unitPrice: 1_000_000_000_000,
      taxRate: 19,
    }).success).toBe(false);
  });
});
