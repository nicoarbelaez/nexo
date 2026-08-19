// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { QuoteDetailPaymentPlan } from '@/modules/quotes/components/quote-detail/quote-detail-payment-plan/quote-detail-payment-plan';
import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';

afterEach(() => {
  cleanup();
});

function paymentPlan(
  overrides: Partial<DocumentDto['paymentPlan']> = {},
): DocumentDto['paymentPlan'] {
  return {
    columns: [
      { id: 'c1', position: 0, key: 'a', header: 'Anticipo', basis: 'amount' },
      { id: 'c2', position: 1, key: 'b', header: 'Saldo', basis: 'amount' },
    ],
    rows: [
      {
        id: 'r1',
        position: 0,
        concept: 'Diseño',
        total: '0.0000',
        cells: [
          { id: 'cell-a', columnKey: 'a', percent: null, amount: '600.0000' },
          { id: 'cell-b', columnKey: 'b', percent: null, amount: '0.0000' },
        ],
      },
    ],
    ...overrides,
  };
}

describe('QuoteDetailPaymentPlan', () => {
  it('renders nothing when there are no rows', () => {
    const { container } = render(
      <QuoteDetailPaymentPlan
        paymentPlan={{ columns: [], rows: [] }}
        breakdownReferenceTotal={1000}
      />,
    );
    expect(container.textContent).toBe('');
  });

  it('shows the SAME shared Faltan under every hito column footer', () => {
    render(
      <QuoteDetailPaymentPlan
        paymentPlan={paymentPlan()}
        breakdownReferenceTotal={1000}
      />,
    );

    // Grand total across all hitos = 600 (a) + 0 (b) = 600 -> Faltan 400
    // (1000-600) shown identically under BOTH hito columns.
    const faltantes = screen.getAllByText(/faltan/i).map((el) => el.textContent);
    expect(faltantes.filter((t) => t?.match(/400/))).toHaveLength(2);
  });

  it('hides the hito delta once the grand total across ALL hitos matches the breakdown total', () => {
    render(
      <QuoteDetailPaymentPlan
        paymentPlan={paymentPlan()}
        breakdownReferenceTotal={600}
      />,
    );
    // Grand total = 600 (exact match) -> hidden for BOTH hito columns.
    // Only the Total row footer (row.total=0 vs 600) shows a delta.
    const faltantes = screen.getAllByText(/faltan/i);
    expect(faltantes).toHaveLength(1);
  });
});
