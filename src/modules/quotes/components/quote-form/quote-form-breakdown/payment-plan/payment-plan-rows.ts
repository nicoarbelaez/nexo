import {
  emptyPaymentPlanColumn,
  emptyPaymentPlanRow,
  MAX_PAYMENT_COLUMNS,
  MAX_PAYMENT_ROWS,
  type PaymentPlanCellForm,
  type PaymentPlanColumnForm,
  type PaymentPlanRowForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';

export function addColumn(
  columns: PaymentPlanColumnForm[],
  rows: PaymentPlanRowForm[],
): { columns: PaymentPlanColumnForm[]; rows: PaymentPlanRowForm[] } {
  if (columns.length >= MAX_PAYMENT_COLUMNS) return { columns, rows };
  const column = emptyPaymentPlanColumn();
  return {
    columns: [...columns, column],
    rows: rows.map((row) => ({
      ...row,
      cells: { ...row.cells, [column.key]: { percent: null, amount: null } },
    })),
  };
}

export function removeColumn(
  columns: PaymentPlanColumnForm[],
  rows: PaymentPlanRowForm[],
  key: string,
): { columns: PaymentPlanColumnForm[]; rows: PaymentPlanRowForm[] } {
  return {
    columns: columns.filter((column) => column.key !== key),
    rows: rows.map((row) => {
      if (!(key in row.cells)) return row;
      const cells = { ...row.cells };
      delete cells[key];
      return { ...row, cells };
    }),
  };
}

export function addRow(rows: PaymentPlanRowForm[]): PaymentPlanRowForm[] {
  if (rows.length >= MAX_PAYMENT_ROWS) return rows;
  return [...rows, emptyPaymentPlanRow()];
}

export function removeRow(
  rows: PaymentPlanRowForm[],
  key: string,
): PaymentPlanRowForm[] {
  return rows.filter((row) => row.key !== key);
}

export function updateRow(
  rows: PaymentPlanRowForm[],
  key: string,
  patch: Partial<PaymentPlanRowForm>,
): PaymentPlanRowForm[] {
  return rows.map((row) => (row.key === key ? { ...row, ...patch } : row));
}

export function updateColumn(
  columns: PaymentPlanColumnForm[],
  key: string,
  patch: Partial<PaymentPlanColumnForm>,
): PaymentPlanColumnForm[] {
  return columns.map((column) =>
    column.key === key ? { ...column, ...patch } : column,
  );
}

export function updateCell(
  rows: PaymentPlanRowForm[],
  rowKey: string,
  columnKey: string,
  cell: PaymentPlanCellForm,
): PaymentPlanRowForm[] {
  return rows.map((row) => {
    if (row.key !== rowKey) return row;
    return { ...row, cells: { ...row.cells, [columnKey]: cell } };
  });
}
