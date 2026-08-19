import { resolveCellAmount } from '@/modules/documents/lib/payment-plan/resolve-payment-plan';
import type {
  PaymentPlanBasis,
  PaymentPlanCellForm,
  PaymentPlanColumnForm,
  PaymentPlanRowForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';

/** 100 minus the sum of every percent hito in the row. */
export function rowPercentRemaining(
  row: PaymentPlanRowForm,
  columns: PaymentPlanColumnForm[],
): number {
  const used = columns.reduce((sum, column) => {
    if (column.basis !== 'percent') return sum;
    const cell = row.cells[column.key];
    return sum + (cell?.percent ?? 0);
  }, 0);
  return 100 - used;
}

/** Row total minus the sum of every amount hito in the row. */
export function rowAmountRemaining(
  row: PaymentPlanRowForm,
  columns: PaymentPlanColumnForm[],
): number {
  const used = columns.reduce((sum, column) => {
    if (column.basis !== 'amount') return sum;
    const cell = row.cells[column.key];
    if (!cell) return sum;
    return sum + resolveCellAmount(cell, 'amount', row.total);
  }, 0);
  return row.total - used;
}

export function rowRemainingForBasis(
  row: PaymentPlanRowForm,
  columns: PaymentPlanColumnForm[],
  basis: PaymentPlanBasis,
): number {
  return basis === 'percent'
    ? rowPercentRemaining(row, columns)
    : rowAmountRemaining(row, columns);
}

export function isPaymentPlanCellEmpty(
  cell: PaymentPlanCellForm,
  basis: PaymentPlanBasis,
): boolean {
  return basis === 'percent' ? cell.percent == null : cell.amount == null;
}

/** Empty cells hint what's left; any cell hints when the row overshoots. */
export function shouldShowPaymentPlanCellHint(
  cell: PaymentPlanCellForm,
  basis: PaymentPlanBasis,
  remaining: number,
): boolean {
  if (remaining === 0) return false;
  if (remaining < 0) return true;
  return isPaymentPlanCellEmpty(cell, basis);
}

/** Breakdown quote total minus an amount (row totals sum, or one hito column's sum). */
export function paymentPlanReferenceDelta(
  referenceTotal: number,
  amount: number,
): number {
  return referenceTotal - amount;
}
