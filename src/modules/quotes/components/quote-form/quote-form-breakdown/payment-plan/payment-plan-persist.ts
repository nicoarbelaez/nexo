import type { PaymentPlanInput } from '@/modules/documents/schemas/payment-plan';
import {
  createPaymentPlanKey,
  type PaymentPlanForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';

/** UI form state → the `paymentPlan` shape the schema/service expect. */
export function paymentPlanToPersist(plan: PaymentPlanForm): PaymentPlanInput {
  return {
    columns: plan.columns.map((column) => ({
      key: column.key,
      header: column.header.trim(),
      basis: column.basis,
    })),
    rows: plan.rows.map((row) => ({
      concept: row.concept.trim(),
      total: Number(row.total) || 0,
      cells: Object.fromEntries(
        Object.entries(row.cells).map(([columnKey, cell]) => [
          columnKey,
          {
            percent: cell.percent == null ? null : Number(cell.percent),
            amount: cell.amount == null ? null : Number(cell.amount),
          },
        ]),
      ),
    })),
  };
}

/** Persisted/template `paymentPlan` shape → UI form state (assigns fresh row keys). */
export function paymentPlanFormFromInput(
  plan: PaymentPlanInput | undefined,
): PaymentPlanForm {
  const columns = (plan?.columns ?? []).map((column) => ({
    key: column.key,
    header: column.header,
    basis: column.basis,
  }));
  const rows = (plan?.rows ?? []).map((row) => ({
    key: createPaymentPlanKey('row'),
    concept: row.concept,
    total: row.total,
    cells: Object.fromEntries(
      Object.entries(row.cells).map(([columnKey, cell]) => [
        columnKey,
        { percent: cell.percent ?? null, amount: cell.amount ?? null },
      ]),
    ),
  }));
  return { columns, rows };
}
