import { describe, expect, it } from 'vitest';

import { CreateQuoteSchema } from '@/modules/quotes/schemas/quote';
import { toSubmitPayload } from '@/modules/quotes/lib/quote/quote-form-payload';
import { emptyPaymentPlan } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';
import type { QuoteFormValues } from '@/modules/quotes/components/quote-form/quote-form-defaults';

function baseValues(
  overrides: Partial<QuoteFormValues> = {},
): QuoteFormValues {
  return {
    clientId: 'client_1',
    issuerId: '',
    title: 'Web',
    concept: '',
    city: '',
    issueDate: '2026-06-23',
    validUntil: '2026-07-07',
    currencyCode: 'COP',
    items: [
      {
        name: 'Diseño',
        quantity: 1,
        unitPrice: 100_000,
        taxRate: 19,
        discountRate: null,
      },
    ],
    sections: [
      {
        kind: 'feature_group',
        title: 'Funcionalidades',
        items: [{ text: 'Diseño responsivo' }],
      },
    ],
    paymentPlan: emptyPaymentPlan(),
    ...overrides,
  };
}

describe('toSubmitPayload', () => {
  it('drops blank section lines so empty rows are not sent', () => {
    const payload = toSubmitPayload(
      baseValues({
        sections: [
          {
            kind: 'icon_list',
            title: 'Incluye',
            items: [{ text: 'Hosting' }, { text: '  ' }, { text: 'SSL' }],
          },
        ],
      }),
    );

    expect(payload.sections[0]?.items).toEqual([
      { text: 'Hosting', icon: undefined },
      { text: 'SSL', icon: undefined },
    ]);
  });

  it('keeps numeric item fields as numbers', () => {
    const payload = toSubmitPayload(baseValues());
    expect(payload.items[0]).toMatchObject({
      quantity: 1,
      unitPrice: 100_000,
      taxRate: 19,
      discountRate: null,
    });
  });

  it('drops a section entirely when every item is blank (regression: used to submit an invalid empty-items section)', () => {
    const payload = toSubmitPayload(
      baseValues({
        sections: [
          {
            kind: 'icon_list',
            title: 'Incluye',
            items: [{ text: '   ' }],
          },
          {
            kind: 'feature_group',
            title: 'Funcionalidades',
            items: [{ text: 'Diseño responsivo' }],
          },
        ],
      }),
    );

    expect(payload.sections).toHaveLength(1);
    expect(CreateQuoteSchema.safeParse(payload).success).toBe(true);
  });

  it('keeps a section that has at least one non-blank item alongside a fully-blank one that gets dropped', () => {
    const payload = toSubmitPayload(
      baseValues({
        sections: [
          { kind: 'icon_list', title: 'Incluye', items: [{ text: 'Hosting' }] },
          { kind: 'rich_text', title: 'Vacío', items: [{ text: '   ' }] },
        ],
      }),
    );

    expect(payload.sections).toHaveLength(1);
    expect(payload.sections[0]?.title).toBe('Incluye');
  });

  it('fails schema for negative prices coming from the form', () => {
    const payload = toSubmitPayload(
      baseValues({
        items: [
          {
            name: 'Diseño',
            quantity: 1,
            unitPrice: -50_000,
            taxRate: 19,
            discountRate: null,
          },
        ],
      }),
    );

    expect(CreateQuoteSchema.safeParse(payload).success).toBe(false);
  });

  it('fails schema for invalid payment plan percents', () => {
    const payload = toSubmitPayload(
      baseValues({
        paymentPlan: {
          columns: [{ key: 'a', header: 'Anticipo', basis: 'percent' }],
          rows: [
            {
              key: 'r1',
              concept: 'Anticipo',
              total: 1000,
              cells: { a: { percent: 150, amount: null } },
            },
          ],
        },
      }),
    );

    expect(CreateQuoteSchema.safeParse(payload).success).toBe(false);
  });

  it('fails schema when a newly added item is still empty', () => {
    const payload = toSubmitPayload(
      baseValues({
        items: [
          {
            name: 'Diseño',
            quantity: 1,
            unitPrice: 100_000,
            taxRate: 19,
            discountRate: null,
          },
          {
            name: '',
            quantity: 1,
            unitPrice: 0,
            taxRate: 19,
            discountRate: null,
          },
        ],
      }),
    );

    expect(CreateQuoteSchema.safeParse(payload).success).toBe(false);
  });

  it('fails schema for fractional COP prices and huge amounts', () => {
    expect(
      CreateQuoteSchema.safeParse(
        toSubmitPayload(
          baseValues({
            items: [
              {
                name: 'Diseño',
                quantity: 1,
                unitPrice: 10.5,
                taxRate: 19,
                discountRate: null,
              },
            ],
          }),
        ),
      ).success,
    ).toBe(false);

    expect(
      CreateQuoteSchema.safeParse(
        toSubmitPayload(
          baseValues({
            items: [
              {
                name: 'Diseño',
                quantity: 1,
                unitPrice: 3_000_000_000,
                taxRate: 19,
                discountRate: null,
              },
            ],
          }),
        ),
      ).success,
    ).toBe(false);
  });

  it('accepts a valid edit payload after deleting extra items', () => {
    const payload = toSubmitPayload(baseValues());
    expect(payload.items).toHaveLength(1);
    expect(CreateQuoteSchema.safeParse(payload).success).toBe(true);
  });
});
