import { roundMoney } from '@/modules/documents/lib/totals/compute/compute-line-total';
import type {
  PaymentPlanCellInput,
  PaymentPlanInput,
} from '@/modules/documents/schemas/payment-plan';
import type { ActorTx } from '@/lib/prisma/actor/with-actor';

/**
 * percent basis → round(rowTotal * percent / 100); amount basis → max(0, amount).
 * Missing values resolve to 0 (spec: zero row total, negative amount clamp).
 */
export function resolveCellAmount(
  cell: PaymentPlanCellInput,
  basis: 'percent' | 'amount',
  rowTotal: number,
): number {
  if (basis === 'percent') {
    return roundMoney(rowTotal * ((cell.percent ?? 0) / 100));
  }
  return Math.max(0, cell.amount ?? 0);
}

/**
 * Persists a payment plan into `document_payment_column` /
 * `document_payment_row` / `document_payment_cell`.
 *
 * Columns are created FIRST, in their own round-trip, because
 * `DocumentPaymentCell.columnId` is a real FK to `document_payment_column.id`
 * (task 6.10, P9 fix — it used to be a free-text `columnKey` string with no
 * referential integrity). Nested Prisma creates cannot reference a sibling
 * row's not-yet-assigned id within the same payload, so cells are created in
 * a second pass once every column's real id is known.
 *
 * `DocumentPaymentColumn.key` survives as the UI's stable PRESENTATION key —
 * it just stops standing in for a foreign key.
 */
export async function persistPaymentPlan(
  tx: ActorTx,
  documentId: string,
  plan: PaymentPlanInput | undefined,
): Promise<void> {
  const columns = plan?.columns ?? [];
  const rows = plan?.rows ?? [];
  if (columns.length === 0 && rows.length === 0) return;

  const columnIdByKey = new Map<string, string>();
  const basisByKey = new Map(columns.map((column) => [column.key, column.basis]));

  for (const [index, column] of columns.entries()) {
    const created = await tx.documentPaymentColumn.create({
      data: {
        documentId,
        position: index,
        key: column.key,
        header: column.header,
        basis: column.basis,
      },
    });
    columnIdByKey.set(column.key, created.id);
  }

  for (const [index, row] of rows.entries()) {
    await tx.documentPaymentRow.create({
      data: {
        documentId,
        position: index,
        concept: row.concept,
        total: row.total,
        cells: {
          create: Object.entries(row.cells).map(([key, cell]) => {
            const columnId = columnIdByKey.get(key);
            if (!columnId) {
              throw new Error(`Payment plan references unknown column key: ${key}`);
            }
            const basis = basisByKey.get(key) ?? 'amount';
            return {
              columnId,
              percent: cell.percent ?? null,
              amount: resolveCellAmount(cell, basis, row.total),
            };
          }),
        },
      },
    });
  }
}
