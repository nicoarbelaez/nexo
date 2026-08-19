import { resolveCellAmount } from '@/modules/documents/lib/payment-plan/resolve-payment-plan';
import type {
  PaymentPlanColumnForm,
  PaymentPlanRowForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';

/**
 * True when the sum of a row's resolved cell contributions exceeds its total.
 * Non-blocking — this is derived UI state, never a zod validation issue (D6).
 */
export function rowOvershoot(
  row: PaymentPlanRowForm,
  columns: PaymentPlanColumnForm[],
): boolean {
  const sum = columns.reduce((total, column) => {
    const cell = row.cells[column.key];
    if (!cell) return total;
    return total + resolveCellAmount(cell, column.basis, row.total);
  }, 0);
  return sum > row.total;
}

/** Keys of every row whose cell contributions overshoot its total. */
export function overshootingRows(
  rows: PaymentPlanRowForm[],
  columns: PaymentPlanColumnForm[],
): string[] {
  return rows
    .filter((row) => rowOvershoot(row, columns))
    .map((row) => row.key);
}
