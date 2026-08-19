// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import type { ReactElement } from 'react';

import {
  emptyPaymentPlanColumn,
  emptyPaymentPlanRow,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';
import { TooltipProvider } from '@/components/ui/tooltip';
import { PaymentPlanTable } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-table/payment-plan-table';

function noop() {}

function renderTable(ui: ReactElement) {
  return render(<TooltipProvider>{ui}</TooltipProvider>);
}

afterEach(() => {
  cleanup();
});

function rowContaining(concept: string): HTMLElement {
  const input = screen.getAllByDisplayValue(concept)[0];
  const row = input.closest('tr');
  if (!row) throw new Error(`No <tr> ancestor found for concept "${concept}"`);
  return row;
}

describe('PaymentPlanTable allocation hints', () => {
  it('shows reference delta below the total footer when plan sum differs', () => {
    const columns = [emptyPaymentPlanColumn({ key: 'a', header: 'Anticipo', basis: 'amount' })];
    const row = emptyPaymentPlanRow({
      key: 'r1',
      concept: 'Concepto A',
      total: 3000,
      cells: { a: { percent: null, amount: 3000 } },
    });

    renderTable(
      <PaymentPlanTable
        fieldErrors={{}}
        columns={columns}
        rows={[row]}
        breakdownReferenceTotal={5000}
        onAddRow={noop}
        onRemoveRow={noop}
        onUpdateRowConcept={noop}
        onUpdateRowTotal={noop}
        onUpdateCell={noop}
        onUpdateColumnHeader={noop}
        onUpdateColumnBasis={noop}
        onRemoveColumn={noop}
      />,
    );

    // Shows under the Total footer AND under the single hito column's own
    // footer (both compare the same $3000 against the same $5000 reference).
    const faltantes = screen.getAllByText(/faltan/i);
    expect(faltantes).toHaveLength(2);
    for (const el of faltantes) {
      expect(el.textContent).toMatch(/2\.000/);
    }
  });

  it('does not show reference delta when plan sum matches breakdown', () => {
    const columns = [emptyPaymentPlanColumn({ key: 'a', header: 'Anticipo', basis: 'amount' })];
    const row = emptyPaymentPlanRow({
      key: 'r1',
      concept: 'Concepto A',
      total: 5000,
      cells: { a: { percent: null, amount: 5000 } },
    });

    renderTable(
      <PaymentPlanTable
        fieldErrors={{}}
        columns={columns}
        rows={[row]}
        breakdownReferenceTotal={5000}
        onAddRow={noop}
        onRemoveRow={noop}
        onUpdateRowConcept={noop}
        onUpdateRowTotal={noop}
        onUpdateCell={noop}
        onUpdateColumnHeader={noop}
        onUpdateColumnBasis={noop}
        onRemoveColumn={noop}
      />,
    );

    expect(screen.queryByText(/faltan/i)).toBeNull();
    expect(screen.queryByText(/sobran/i)).toBeNull();
  });

  it('wraps empty percent hito cells with allocation hint trigger', () => {
    const columns = [
      emptyPaymentPlanColumn({ key: 'a', header: 'A', basis: 'percent' }),
      emptyPaymentPlanColumn({ key: 'b', header: 'B', basis: 'percent' }),
    ];
    const row = emptyPaymentPlanRow({
      key: 'r1',
      concept: 'Concepto B',
      total: 1000,
      cells: {
        a: { percent: 40, amount: null },
        b: { percent: null, amount: null },
      },
    });

    renderTable(
      <PaymentPlanTable
        fieldErrors={{}}
        columns={columns}
        rows={[row]}
        breakdownReferenceTotal={1000}
        onAddRow={noop}
        onRemoveRow={noop}
        onUpdateRowConcept={noop}
        onUpdateRowTotal={noop}
        onUpdateCell={noop}
        onUpdateColumnHeader={noop}
        onUpdateColumnBasis={noop}
        onRemoveColumn={noop}
      />,
    );

    const rowEl = rowContaining('Concepto B');
    expect(within(rowEl).getAllByLabelText('Porcentaje').length).toBeGreaterThan(0);
    expect(rowEl.querySelectorAll('[data-slot="tooltip-trigger"]').length).toBeGreaterThan(0);
  });

  it('shows the SAME shared delta below every hito column (hitos split one total between them)', () => {
    const columns = [
      emptyPaymentPlanColumn({ key: 'a', header: 'Anticipo', basis: 'amount' }),
      emptyPaymentPlanColumn({ key: 'b', header: 'Saldo', basis: 'amount' }),
    ];
    const row = emptyPaymentPlanRow({
      key: 'r1',
      concept: 'Concepto A',
      // Row total intentionally differs from the hito sum below, so the
      // Total column footer's own delta doesn't interfere with this assertion.
      total: 1,
      cells: {
        a: { percent: null, amount: 3000 },
        b: { percent: null, amount: 4000 },
      },
    });

    renderTable(
      <PaymentPlanTable
        fieldErrors={{}}
        columns={columns}
        rows={[row]}
        breakdownReferenceTotal={5000}
        onAddRow={noop}
        onRemoveRow={noop}
        onUpdateRowConcept={noop}
        onUpdateRowTotal={noop}
        onUpdateCell={noop}
        onUpdateColumnHeader={noop}
        onUpdateColumnBasis={noop}
        onRemoveColumn={noop}
      />,
    );

    // Grand total across every hito = 3000 + 4000 = 7000, past the 5000
    // reference -> BOTH hito columns show the same "Sobran 2.000".
    const sobrantes = screen.getAllByText(/sobran/i);
    expect(sobrantes).toHaveLength(2);
    for (const el of sobrantes) {
      expect(el.textContent).toMatch(/2\.000/);
    }
  });

  it('hides the hito delta once the grand total across ALL hitos matches the reference exactly', () => {
    const columns = [
      emptyPaymentPlanColumn({ key: 'a', header: 'Hito 1', basis: 'amount' }),
      emptyPaymentPlanColumn({ key: 'b', header: 'Hito 2', basis: 'amount' }),
    ];
    const row = emptyPaymentPlanRow({
      key: 'r1',
      concept: 'Concepto A',
      // Row total matches the reference too, so the Total column footer
      // shows no delta of its own — isolates the assertion to the hitos.
      total: 59_500,
      cells: {
        a: { percent: null, amount: 500 },
        b: { percent: null, amount: 59_000 },
      },
    });

    renderTable(
      <PaymentPlanTable
        fieldErrors={{}}
        columns={columns}
        rows={[row]}
        breakdownReferenceTotal={59_500}
        onAddRow={noop}
        onRemoveRow={noop}
        onUpdateRowConcept={noop}
        onUpdateRowTotal={noop}
        onUpdateCell={noop}
        onUpdateColumnHeader={noop}
        onUpdateColumnBasis={noop}
        onRemoveColumn={noop}
      />,
    );

    // 500 + 59.000 = 59.500 exactly -> neither hito shows a delta, even
    // though Hito 1 on its own is far short of the total.
    expect(screen.queryByText(/faltan/i)).toBeNull();
    expect(screen.queryByText(/sobran/i)).toBeNull();
  });

  it('does not render the legacy overshoot FieldError', () => {
    const columns = [emptyPaymentPlanColumn({ key: 'a', header: 'Anticipo', basis: 'percent' })];
    const overshootingRow = emptyPaymentPlanRow({
      key: 'bad',
      concept: 'Concepto A',
      total: 1000,
      cells: { a: { percent: 150, amount: null } },
    });

    renderTable(
      <PaymentPlanTable
        fieldErrors={{}}
        columns={columns}
        rows={[overshootingRow]}
        breakdownReferenceTotal={1000}
        onAddRow={noop}
        onRemoveRow={noop}
        onUpdateRowConcept={noop}
        onUpdateRowTotal={noop}
        onUpdateCell={noop}
        onUpdateColumnHeader={noop}
        onUpdateColumnBasis={noop}
        onRemoveColumn={noop}
      />,
    );

    const row = rowContaining('Concepto A');
    expect(within(row).queryByRole('alert')).toBeNull();
  });
});
