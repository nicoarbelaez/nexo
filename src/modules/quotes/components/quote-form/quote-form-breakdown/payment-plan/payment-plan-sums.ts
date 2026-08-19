import { resolveCellAmount } from '@/modules/documents/lib/payment-plan/resolve-payment-plan';
import type {
  PaymentPlanColumnForm,
  PaymentPlanRowForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';

/** Sum of a hito column's resolved amounts across every row (footer cell). */
export function paymentPlanColumnSum(
  rows: PaymentPlanRowForm[],
  column: PaymentPlanColumnForm,
): number {
  return rows.reduce((sum, row) => {
    const cell = row.cells[column.key];
    if (!cell) return sum;
    return sum + resolveCellAmount(cell, column.basis, row.total);
  }, 0);
}

/** Sum of every row's total (Total column footer cell). */
export function paymentPlanRowsTotalSum(rows: PaymentPlanRowForm[]): number {
  return rows.reduce((sum, row) => sum + row.total, 0);
}

/**
 * Sum of every hito column's own sum — total money actually allocated
 * across every hito, regardless of which column. This is the SHARED
 * "Faltan/Sobran" value shown under every hito column footer identically:
 * hitos split one total between them, so the question "how much is
 * missing/left over" only makes sense for the hitos *together*, not one
 * column in isolation. Not the same as `paymentPlanRowsTotalSum`: that
 * sums each row's own `total` field; this sums what the hito cells
 * actually add up to.
 */
export function paymentPlanHitoColumnsGrandTotal(
  rows: PaymentPlanRowForm[],
  columns: PaymentPlanColumnForm[],
): number {
  return columns.reduce(
    (sum, column) => sum + paymentPlanColumnSum(rows, column),
    0,
  );
}
