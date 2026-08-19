import type {
  DocumentPaymentPlanColumnDto,
  DocumentPaymentPlanRowDto,
} from '@/modules/documents/mappers/document-mapper';
import type {
  PaymentPlanColumnForm,
  PaymentPlanRowForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';
import { moneyFromWire } from '@/shared/money/money-serialization';

/**
 * Saved-quote payment-plan DTOs → the same `PaymentPlanColumnForm[]` /
 * `PaymentPlanRowForm[]` shape the live form uses — so the read-only detail
 * view can reuse `paymentPlanColumnSum` / `paymentPlanRowsTotalSum` /
 * `PaymentPlanReferenceDelta` unchanged instead of re-deriving the same
 * sums a second way.
 */
export function toPaymentPlanColumnForms(
  columns: DocumentPaymentPlanColumnDto[],
): PaymentPlanColumnForm[] {
  return columns.map((column) => ({
    key: column.key,
    header: column.header,
    basis: column.basis,
  }));
}

export function toPaymentPlanRowForms(
  rows: DocumentPaymentPlanRowDto[],
): PaymentPlanRowForm[] {
  return rows.map((row) => ({
    key: row.id,
    concept: row.concept,
    total: moneyFromWire(row.total).toNumber(),
    cells: Object.fromEntries(
      row.cells.map((cell) => [
        cell.columnKey,
        { percent: cell.percent, amount: moneyFromWire(cell.amount).toNumber() },
      ]),
    ),
  }));
}
