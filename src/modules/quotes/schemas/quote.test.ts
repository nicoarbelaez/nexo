import { describe, expect, it, vi } from 'vitest';

import {
  CreateQuoteSchema,
  UpdateQuoteSchema,
} from '@/modules/quotes/schemas/quote';

const validQuote = {
  clientId: 'client_1',
  title: 'Cotización web',
  issueDate: '2026-06-23',
  validUntil: '2026-07-07',
  items: [
    {
      name: 'Diseño',
      quantity: 1,
      unitPrice: 100_000,
      taxRate: 19,
    },
  ],
  sections: [
    {
      kind: 'feature_group',
      title: 'Funcionalidades',
      items: [{ text: 'Diseño responsivo' }],
    },
  ],
};

describe('CreateQuoteSchema', () => {
  it('requires validUntil', () => {
    const result = CreateQuoteSchema.safeParse({
      clientId: 'client_1',
      title: 'Cotización web',
      issueDate: '2026-06-23',
      items: [
        {
          name: 'Diseño',
          quantity: 1,
          unitPrice: 100_000,
          taxRate: 19,
        },
      ],
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some((issue) => issue.path.includes('validUntil')),
      ).toBe(true);
    }
  });

  it('rejects validUntil on or before issueDate', () => {
    const result = CreateQuoteSchema.safeParse({
      ...validQuote,
      issueDate: '2026-07-07',
      validUntil: '2026-06-23',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some((issue) => issue.path.includes('validUntil')),
      ).toBe(true);
    }
  });

  it('rejects ancient issue dates and far-future validity', () => {
    expect(
      CreateQuoteSchema.safeParse({
        ...validQuote,
        issueDate: '1800-01-01',
        validUntil: '1800-01-15',
      }).success,
    ).toBe(false);

    expect(
      CreateQuoteSchema.safeParse({
        ...validQuote,
        validUntil: '9999-12-31',
      }).success,
    ).toBe(false);
  });

  it('rejects negative, NaN and zero item amounts', () => {
    expect(
      CreateQuoteSchema.safeParse({
        ...validQuote,
        items: [{ ...validQuote.items[0], unitPrice: -1 }],
      }).success,
    ).toBe(false);

    expect(
      CreateQuoteSchema.safeParse({
        ...validQuote,
        items: [{ ...validQuote.items[0], quantity: 0 }],
      }).success,
    ).toBe(false);

    expect(
      CreateQuoteSchema.safeParse({
        ...validQuote,
        items: [{ ...validQuote.items[0], unitPrice: Number.NaN }],
      }).success,
    ).toBe(false);

    expect(
      CreateQuoteSchema.safeParse({
        ...validQuote,
        items: [{ ...validQuote.items[0], unitPrice: 0 }],
      }).success,
    ).toBe(false);
  });

  it('rejects empty items, blank sections and invalid payment plans', () => {
    expect(
      CreateQuoteSchema.safeParse({ ...validQuote, items: [] }).success,
    ).toBe(false);

    expect(
      CreateQuoteSchema.safeParse({
        ...validQuote,
        sections: [{ kind: 'icon_list', title: 'Incluye', items: [] }],
      }).success,
    ).toBe(false);

    expect(
      CreateQuoteSchema.safeParse({
        ...validQuote,
        sections: [
          ...validQuote.sections,
          { kind: 'notes', title: '   ', items: [{ text: 'Entrega' }] },
        ],
      }).success,
    ).toBe(false);

    expect(
      CreateQuoteSchema.safeParse({
        ...validQuote,
        paymentPlan: {
          columns: [{ key: 'a', header: 'Anticipo', basis: 'percent' }],
          rows: [
            {
              concept: 'Anticipo',
              total: 1000,
              cells: { a: { percent: 150 } },
            },
          ],
        },
      }).success,
    ).toBe(false);

    expect(
      CreateQuoteSchema.safeParse({
        ...validQuote,
        paymentPlan: {
          columns: [{ key: 'a', header: 'Anticipo', basis: 'amount' }],
          rows: [
            {
              concept: 'Anticipo',
              total: 1000,
              cells: { a: { amount: -1 } },
            },
          ],
        },
      }).success,
    ).toBe(false);
  });

  it('accepts a valid quote payload', () => {
    const result = CreateQuoteSchema.safeParse(validQuote);

    expect(result.success).toBe(true);
  });

  it('rejects an issue date after today', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 7, 16, 12, 0, 0));

    expect(
      CreateQuoteSchema.safeParse({
        ...validQuote,
        issueDate: '2026-08-17',
        validUntil: '2026-08-31',
      }).success,
    ).toBe(false);

    vi.useRealTimers();
  });
});

describe('UpdateQuoteSchema', () => {
  it('uses the same rules as create when editing', () => {
    expect(UpdateQuoteSchema.safeParse(validQuote).success).toBe(true);

    expect(
      UpdateQuoteSchema.safeParse({
        ...validQuote,
        validUntil: undefined,
      }).success,
    ).toBe(false);

    expect(
      UpdateQuoteSchema.safeParse({
        ...validQuote,
        items: [{ ...validQuote.items[0], quantity: -2 }],
      }).success,
    ).toBe(false);
  });

  it('accepts adding items, sections and a payment plan on edit', () => {
    const result = UpdateQuoteSchema.safeParse({
      ...validQuote,
      items: [
        validQuote.items[0],
        { name: 'Hosting', quantity: 12, unitPrice: 80_000, taxRate: 19 },
      ],
      sections: [
        {
          kind: 'icon_list',
          title: 'Incluye',
          items: [{ text: 'SSL' }, { text: 'Soporte' }],
        },
        {
          kind: 'feature_group',
          title: 'Funcionalidades',
          items: [{ text: 'Diseño responsivo' }],
        },
      ],
      paymentPlan: {
        columns: [{ key: 'a', header: 'Anticipo', basis: 'percent' }],
        rows: [
          { concept: 'Anticipo', total: 1000, cells: { a: { percent: 50 } } },
        ],
      },
    });

    expect(result.success).toBe(true);
  });

  it('rejects removing all items on edit', () => {
    expect(
      UpdateQuoteSchema.safeParse({ ...validQuote, items: [] }).success,
    ).toBe(false);
  });
});
