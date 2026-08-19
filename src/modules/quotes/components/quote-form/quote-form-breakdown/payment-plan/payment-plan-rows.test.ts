import { describe, expect, it } from 'vitest';

import {
  emptyPaymentPlanColumn,
  emptyPaymentPlanRow,
  type PaymentPlanColumnForm,
  type PaymentPlanRowForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';
import {
  addColumn,
  addRow,
  removeColumn,
  removeRow,
  updateCell,
  updateColumn,
  updateRow,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-rows';

function column(overrides: Partial<PaymentPlanColumnForm> = {}): PaymentPlanColumnForm {
  return emptyPaymentPlanColumn({ key: 'a', header: 'A', basis: 'percent', ...overrides });
}

function row(overrides: Partial<PaymentPlanRowForm> = {}): PaymentPlanRowForm {
  return emptyPaymentPlanRow({ key: 'r1', concept: 'Diseño', total: 1000, ...overrides });
}

describe('payment-plan-rows', () => {
  it('addColumn appends a new column and adds an empty cell to every existing row', () => {
    const columns = [column()];
    const rows = [row({ cells: { a: { percent: 50, amount: null } } })];

    const next = addColumn(columns, rows);

    expect(next.columns).toHaveLength(2);
    expect(next.rows[0]!.cells).toHaveProperty(next.columns[1]!.key);
  });

  it('removeColumn prunes the column and every cell keyed to it, leaving other columns/cells intact', () => {
    const columns = [column({ key: 'a' }), column({ key: 'b', header: 'B' })];
    const rows = [
      row({
        cells: {
          a: { percent: 50, amount: null },
          b: { percent: 30, amount: null },
        },
      }),
    ];

    const next = removeColumn(columns, rows, 'a');

    expect(next.columns.map((c) => c.key)).toEqual(['b']);
    expect(next.rows[0]!.cells).toEqual({ b: { percent: 30, amount: null } });
  });

  it('addRow appends an empty row', () => {
    const rows = [row()];
    const next = addRow(rows);
    expect(next).toHaveLength(2);
  });

  it('removeRow drops the row by key', () => {
    const rows = [row({ key: 'r1' }), row({ key: 'r2' })];
    const next = removeRow(rows, 'r1');
    expect(next.map((r) => r.key)).toEqual(['r2']);
  });

  it('updateRow patches concept/total on the matching row only', () => {
    const rows = [row({ key: 'r1', concept: 'A' }), row({ key: 'r2', concept: 'B' })];
    const next = updateRow(rows, 'r1', { total: 5000 });
    expect(next.find((r) => r.key === 'r1')!.total).toBe(5000);
    expect(next.find((r) => r.key === 'r2')!.total).toBe(1000);
  });

  it('updateColumn patches header/basis on the matching column only', () => {
    const columns = [column({ key: 'a' }), column({ key: 'b' })];
    const next = updateColumn(columns, 'a', { header: 'Anticipo' });
    expect(next.find((c) => c.key === 'a')!.header).toBe('Anticipo');
    expect(next.find((c) => c.key === 'b')!.header).toBe('A');
  });

  it('updateCell sets the cell for the given row and column key', () => {
    const rows = [row({ key: 'r1', cells: {} })];
    const next = updateCell(rows, 'r1', 'a', { percent: 25, amount: null });
    expect(next.find((r) => r.key === 'r1')!.cells.a).toEqual({
      percent: 25,
      amount: null,
    });
  });
});
