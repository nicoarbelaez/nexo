'use client';

import { CurrencyInput } from '@/shared/forms/currency-input';
import { QuantityNumberField } from '@/shared/forms/quantity-number-field';
import type {
  PaymentPlanColumnForm,
  PaymentPlanRowForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';
import { PaymentPlanCellHint } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-table/payment-plan-cell-hint';
import type { PaymentPlanTableMeta } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-table/payment-plan-table-columns';
import {
  isPaymentPlanAmountAllowed,
  PAYMENT_PLAN_MAX_PERCENT,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-table/payment-plan-table-layout';
import { rowRemainingForBasis } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-row-remaining';
import { TableInputErrorTooltip } from '@/shared/table/table-input-error-tooltip';

type PaymentPlanMilestoneCellProps = {
  row: { id: string; original: PaymentPlanRowForm };
  rowIndex: number;
  column: PaymentPlanColumnForm;
  idPrefix: string;
  meta: PaymentPlanTableMeta;
};

export function PaymentPlanMilestoneCell({
  row,
  rowIndex,
  column,
  idPrefix,
  meta,
}: PaymentPlanMilestoneCellProps) {
  const columns = meta.getColumns();
  const current = columns.find((entry) => entry.key === column.key) ?? column;
  const cell = row.original.cells[column.key] ?? {
    percent: null,
    amount: null,
  };
  const remaining = rowRemainingForBasis(row.original, columns, current.basis);
  const error = meta.getCellError(rowIndex, column.key);

  if (current.basis === 'percent') {
    return (
      <TableInputErrorTooltip error={error}>
        <PaymentPlanCellHint basis="percent" cell={cell} remaining={remaining}>
          <QuantityNumberField
            id={`${idPrefix}-${row.id}-${column.key}`}
            kind="percent"
            nullable
            variant="ghost"
            underline
            min={0}
            max={PAYMENT_PLAN_MAX_PERCENT}
            value={cell.percent}
            aria-label="Porcentaje"
            aria-invalid={Boolean(error)}
            className="w-full min-w-0"
            onValueChange={(percent) =>
              meta.onUpdateCell(row.original.key, column.key, {
                percent,
                amount: null,
              })
            }
          />
        </PaymentPlanCellHint>
      </TableInputErrorTooltip>
    );
  }

  return (
    <TableInputErrorTooltip error={error}>
      <PaymentPlanCellHint basis="amount" cell={cell} remaining={remaining}>
        <CurrencyInput
          id={`${idPrefix}-${row.id}-${column.key}`}
          variant="ghost"
          underline
          value={cell.amount ?? 0}
          aria-label="Monto"
          aria-invalid={Boolean(error)}
          className="w-full min-w-0"
          isAllowed={(values) => isPaymentPlanAmountAllowed(values.floatValue)}
          onValueChange={(amount) =>
            meta.onUpdateCell(row.original.key, column.key, {
              percent: null,
              amount,
            })
          }
        />
      </PaymentPlanCellHint>
    </TableInputErrorTooltip>
  );
}
