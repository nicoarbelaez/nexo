'use client';

import { PlusIcon, Trash2Icon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type {
  PaymentPlanBasis,
  PaymentPlanCellForm,
  PaymentPlanColumnForm,
  PaymentPlanRowForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';
import { PaymentPlanMilestoneCell } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-table/payment-plan-milestone-cell';
import { PaymentPlanReferenceDelta } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-table/payment-plan-reference-delta';
import { formatMoney } from '@/shared/money/format-money';
import { CurrencyInput } from '@/shared/forms/currency-input';
import { isPaymentPlanAmountAllowed } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-table/payment-plan-table-layout';
import { createAppColumnHelper } from '@/shared/table/create-table';
import { TableInputErrorTooltip } from '@/shared/table/table-input-error-tooltip';

export type PaymentPlanTableMeta = {
  /** Read fresh (non-memoized) column state so typing a header never rebuilds column defs (D7). */
  getColumns: () => PaymentPlanColumnForm[];
  onUpdateColumnHeader: (key: string, header: string) => void;
  onUpdateColumnBasis: (key: string, basis: PaymentPlanBasis) => void;
  onRemoveColumn: (key: string) => void;
  onUpdateRowConcept: (rowKey: string, concept: string) => void;
  onUpdateRowTotal: (rowKey: string, total: number) => void;
  onUpdateCell: (rowKey: string, columnKey: string, cell: PaymentPlanCellForm) => void;
  onRemoveRow: (rowKey: string) => void;
  onAddRow: () => void;
  /** Sum of a hito column's resolved amounts across every row (footer cell). */
  getColumnSum: (columnKey: string) => number;
  /** Total money allocated across ALL hito columns together — same value shown under every hito column footer. */
  hitoColumnsGrandTotal: number;
  /** Sum of every row's total (footer cell). */
  getRowsTotalSum: () => number;
  /** Breakdown quote total used as the payment-plan reference. */
  breakdownReferenceTotal: number;
  /** `errorMap.onSubmit.fields` message for `paymentPlan.rows[rowIndex].concept`. */
  getConceptError: (rowIndex: number) => string | undefined;
  /** `errorMap.onSubmit.fields` message for `paymentPlan.columns[columnIndex].header`. */
  getColumnHeaderError: (columnKey: string) => string | undefined;
  /** `errorMap.onSubmit.fields` message for the hito cell matching `column.basis`. */
  getCellError: (rowIndex: number, columnKey: string) => string | undefined;
};

function metaOf(table: { options: { meta?: unknown } }): PaymentPlanTableMeta {
  return table.options.meta as PaymentPlanTableMeta;
}

const columnHelper = createAppColumnHelper<PaymentPlanRowForm>();

export function createPaymentPlanColumns(columns: PaymentPlanColumnForm[], idPrefix: string) {
  return columnHelper.columns([
    columnHelper.accessor('concept', {
      id: 'concept',
      header: () => (
        <Label required variant="table">
          Concepto
        </Label>
      ),
      cell: ({ row, table }) => {
        const meta = metaOf(table);
        const error = meta.getConceptError(row.index);
        return (
          <TableInputErrorTooltip error={error}>
            <Input
              id={`${idPrefix}-${row.id}-concept`}
              variant="ghost"
              underline
              value={row.original.concept}
              aria-label="Concepto"
              aria-invalid={Boolean(error)}
              placeholder="Concepto"
              className="w-full min-w-0"
              onChange={(event) => meta.onUpdateRowConcept(row.original.key, event.target.value)}
            />
          </TableInputErrorTooltip>
        );
      },
      footer: ({ table }) => {
        const meta = metaOf(table);
        return (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="-ml-2 min-h-11"
            onClick={meta.onAddRow}
          >
            <PlusIcon className="size-4" aria-hidden />
            Agregar fila
          </Button>
        );
      },
    }),
    ...columns.map((column) =>
      columnHelper.display({
        id: column.key,
        header: ({ table }) => {
          const meta = metaOf(table);
          const current = meta.getColumns().find((c) => c.key === column.key) ?? column;
          const error = meta.getColumnHeaderError(column.key);
          return (
            <div className="flex items-center gap-1">
              <TableInputErrorTooltip error={error} className="min-w-0 flex-1">
                <Input
                  variant="ghost"
                  underline
                  value={current.header}
                  aria-label="Encabezado de hito"
                  aria-invalid={Boolean(error)}
                  placeholder="Hito"
                  className="w-full min-w-0"
                  onChange={(event) => meta.onUpdateColumnHeader(column.key, event.target.value)}
                />
              </TableInputErrorTooltip>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="text-xs"
                aria-label={`Cambiar tipo de columna ${current.header || column.key}`}
                onClick={() =>
                  meta.onUpdateColumnBasis(
                    column.key,
                    current.basis === 'percent' ? 'amount' : 'percent',
                  )
                }
              >
                {current.basis === 'percent' ? '%' : '$'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Eliminar columna ${current.header || column.key}`}
                className="text-muted-foreground hover:text-destructive"
                onClick={() => meta.onRemoveColumn(column.key)}
              >
                <Trash2Icon />
              </Button>
            </div>
          );
        },
        cell: ({ row, table }) => (
          <PaymentPlanMilestoneCell
            row={row}
            rowIndex={row.index}
            column={column}
            idPrefix={idPrefix}
            meta={metaOf(table)}
          />
        ),
        footer: ({ table }) => {
          const meta = metaOf(table);
          const columnSum = meta.getColumnSum(column.key);
          return (
            <div className="flex flex-col items-end gap-0.5">
              <span className="text-foreground block text-right font-mono text-xs font-semibold tabular-nums">
                {formatMoney(columnSum)}
              </span>
              <PaymentPlanReferenceDelta
                referenceTotal={meta.breakdownReferenceTotal}
                amount={meta.hitoColumnsGrandTotal}
              />
            </div>
          );
        },
      }),
    ),
    columnHelper.accessor('total', {
      id: 'total',
      header: 'Total',
      cell: ({ row, table }) => {
        const meta = metaOf(table);
        return (
          <CurrencyInput
            id={`${idPrefix}-${row.id}-total`}
            variant="ghost"
            underline
            value={row.original.total}
            aria-label="Total de la fila"
            className="w-full min-w-0"
            isAllowed={(values) => isPaymentPlanAmountAllowed(values.floatValue)}
            onValueChange={(total) => meta.onUpdateRowTotal(row.original.key, total)}
          />
        );
      },
      footer: ({ table }) => {
        const meta = metaOf(table);
        return (
          <div className="flex flex-col items-end gap-0.5">
            <span className="text-primary block text-right font-mono text-sm font-semibold tabular-nums">
              {formatMoney(meta.getRowsTotalSum())}
            </span>
            <PaymentPlanReferenceDelta
              referenceTotal={meta.breakdownReferenceTotal}
              amount={meta.getRowsTotalSum()}
            />
          </div>
        );
      },
    }),
    columnHelper.display({
      id: 'actions',
      header: '',
      cell: ({ row, table }) => {
        const meta = metaOf(table);
        return (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Eliminar fila"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => meta.onRemoveRow(row.original.key)}
          >
            <Trash2Icon />
          </Button>
        );
      },
      footer: () => null,
    }),
  ]);
}
