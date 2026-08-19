import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { CreateQuoteSchema } from '@/modules/quotes/schemas/quote';
import { zodIssuesToFormFields } from '@/modules/quotes/lib/zod-issues-to-form-fields';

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
};

describe('zodIssuesToFormFields', () => {
  it('maps array indexes to TanStack field names', () => {
    const result = CreateQuoteSchema.safeParse({
      ...validQuote,
      items: [{ ...validQuote.items[0], unitPrice: -1 }],
    });

    expect(result.success).toBe(false);
    if (result.success) return;

    const fields = zodIssuesToFormFields(result.error.issues);
    expect(fields['items[0].unitPrice']).toBe('El precio no puede ser negativo');
    expect(fields['items.0.unitPrice']).toBeUndefined();
  });

  it('maps nested section item paths', () => {
    const schema = z.object({
      sections: z.array(
        z.object({
          items: z.array(z.object({ text: z.string().min(1, 'El texto es obligatorio') })),
        }),
      ),
    });
    const result = schema.safeParse({
      sections: [{ items: [{ text: '' }] }],
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    const fields = zodIssuesToFormFields(result.error.issues);
    expect(fields['sections[0].items[0].text']).toBe('El texto es obligatorio');
    expect(fields['sections[0].items']).toBe('El texto es obligatorio');
  });

  it('maps payment plan cell percent paths', () => {
    const result = CreateQuoteSchema.safeParse({
      ...validQuote,
      paymentPlan: {
        columns: [{ key: 'a', header: 'Anticipo', basis: 'percent' }],
        rows: [
          { concept: 'Anticipo', total: 1000, cells: { a: { percent: 150 } } },
        ],
      },
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(
      zodIssuesToFormFields(result.error.issues)[
        'paymentPlan.rows[0].cells.a.percent'
      ],
    ).toBe('El porcentaje no puede superar 100%');
  });
});
