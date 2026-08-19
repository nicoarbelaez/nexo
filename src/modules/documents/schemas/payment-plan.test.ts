import { describe, expect, it } from 'vitest';

import { PaymentPlanInputSchema } from '@/modules/documents/schemas/payment-plan';

function basePlan(overrides: Partial<Parameters<typeof PaymentPlanInputSchema.parse>[0]> = {}) {
  return {
    columns: [{ key: 'anticipo', header: 'Anticipo', basis: 'percent' as const }],
    rows: [
      {
        concept: 'Diseño web',
        total: 1_000_000,
        cells: { anticipo: { percent: 50, amount: null } },
      },
    ],
    ...overrides,
  };
}

describe('PaymentPlanInputSchema', () => {
  it('accepts a well-formed plan', () => {
    const result = PaymentPlanInputSchema.safeParse(basePlan());
    expect(result.success).toBe(true);
  });

  it('accepts an empty plan (zero columns, zero rows)', () => {
    const result = PaymentPlanInputSchema.safeParse({ columns: [], rows: [] });
    expect(result.success).toBe(true);
  });

  it('rejects a cell keyed to an unknown column', () => {
    const result = PaymentPlanInputSchema.safeParse(
      basePlan({
        rows: [
          {
            concept: 'Diseño web',
            total: 1_000_000,
            cells: { unknown_key: { percent: 50, amount: null } },
          },
        ],
      }),
    );
    expect(result.success).toBe(false);
  });

  it('rejects duplicate column keys', () => {
    const result = PaymentPlanInputSchema.safeParse(
      basePlan({
        columns: [
          { key: 'anticipo', header: 'Anticipo', basis: 'percent' as const },
          { key: 'anticipo', header: 'Otro', basis: 'amount' as const },
        ],
      }),
    );
    expect(result.success).toBe(false);
  });

  it('does not treat row cells summing over the row total as a validation error', () => {
    const result = PaymentPlanInputSchema.safeParse(
      basePlan({
        columns: [
          { key: 'a', header: 'A', basis: 'percent' as const },
          { key: 'b', header: 'B', basis: 'percent' as const },
        ],
        rows: [
          {
            concept: 'Diseño web',
            total: 1_000_000,
            cells: {
              a: { percent: 80, amount: null },
              b: { percent: 80, amount: null },
            },
          },
        ],
      }),
    );
    expect(result.success).toBe(true);
  });

  it('rejects more than 12 columns', () => {
    const columns = Array.from({ length: 13 }, (_, i) => ({
      key: `c${i}`,
      header: `C${i}`,
      basis: 'percent' as const,
    }));
    const result = PaymentPlanInputSchema.safeParse({ columns, rows: [] });
    expect(result.success).toBe(false);
  });

  it('rejects more than 50 rows', () => {
    const rows = Array.from({ length: 51 }, (_, i) => ({
      concept: `Row ${i}`,
      total: 100,
      cells: {},
    }));
    const result = PaymentPlanInputSchema.safeParse({ columns: [], rows });
    expect(result.success).toBe(false);
  });

  it('rejects an invalid column key format', () => {
    const result = PaymentPlanInputSchema.safeParse(
      basePlan({
        columns: [{ key: 'Invalid Key!', header: 'X', basis: 'percent' as const }],
      }),
    );
    expect(result.success).toBe(false);
  });
});
