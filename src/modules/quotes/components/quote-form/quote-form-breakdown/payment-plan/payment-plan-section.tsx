'use client';

import { PlusIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  addColumn,
  addRow,
  removeColumn,
  removeRow,
  updateCell,
  updateColumn,
  updateRow,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-rows';
import {
  emptyPaymentPlan,
  MAX_PAYMENT_COLUMNS,
  type PaymentPlanForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';
import { PaymentPlanTable } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-table/payment-plan-table';
import type { QuoteFormApi } from '@/modules/quotes/components/quote-form/use-quote-form';
import { computeDocumentTotals } from '@/modules/documents/lib/totals/compute/compute-document-totals';
import { selectQuoteFormFieldErrors } from '@/modules/quotes/lib/quote-form-error-map';
import { useFormSectionSync } from '@/shared/forms/section/section-sync/use-form-section-sync';
import { FormSection } from '@/shared/forms/section/form-section/form-section';
import { useQuoteBreakdownStore } from '@/shared/stores/quote-breakdown-store';

type PaymentPlanSectionProps = {
  form: QuoteFormApi;
};

export function PaymentPlanSection({ form }: PaymentPlanSectionProps) {
  const { state: plan, commit } = useFormSectionSync<
    PaymentPlanForm,
    PaymentPlanForm | undefined
  >({
    form,
    field: 'paymentPlan',
    fromField: (value) => value ?? emptyPaymentPlan(),
    toField: (state) => state,
  });
  const breakdownLines = useQuoteBreakdownStore((state) => state.lines);
  const breakdownReferenceTotal = computeDocumentTotals({
    lines: breakdownLines,
  }).total;

  return (
    <FormSection
      title="Plan de pagos"
      description="Matriz de conceptos x hitos (máx. 12 columnas, 50 filas). Opcional."
      action={
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-11 shrink-0"
          disabled={plan.columns.length >= MAX_PAYMENT_COLUMNS}
          onClick={() => commit(addColumn(plan.columns, plan.rows))}
        >
          <PlusIcon className="size-4" aria-hidden />
          Agregar hito
        </Button>
      }
    >
      {plan.columns.length === 0 ? (
        <p className="px-4 py-6 text-sm text-muted-foreground">
          Agrega un hito para definir el plan de pagos.
        </p>
      ) : (
        <form.Subscribe selector={selectQuoteFormFieldErrors}>
          {(fieldErrors) => (
            <PaymentPlanTable
              columns={plan.columns}
              rows={plan.rows}
              fieldErrors={fieldErrors}
              breakdownReferenceTotal={breakdownReferenceTotal}
              onAddRow={() => commit({ ...plan, rows: addRow(plan.rows) })}
              onRemoveRow={(rowKey) =>
                commit({ ...plan, rows: removeRow(plan.rows, rowKey) })
              }
              onUpdateRowConcept={(rowKey, concept) =>
                commit({
                  ...plan,
                  rows: updateRow(plan.rows, rowKey, { concept }),
                })
              }
              onUpdateRowTotal={(rowKey, total) =>
                commit({
                  ...plan,
                  rows: updateRow(plan.rows, rowKey, { total }),
                })
              }
              onUpdateCell={(rowKey, columnKey, cell) =>
                commit({
                  ...plan,
                  rows: updateCell(plan.rows, rowKey, columnKey, cell),
                })
              }
              onUpdateColumnHeader={(key, header) =>
                commit({
                  ...plan,
                  columns: updateColumn(plan.columns, key, { header }),
                })
              }
              onUpdateColumnBasis={(key, basis) =>
                commit({
                  ...plan,
                  columns: updateColumn(plan.columns, key, { basis }),
                })
              }
              onRemoveColumn={(key) => {
                const next = removeColumn(plan.columns, plan.rows, key);
                commit(next);
              }}
            />
          )}
        </form.Subscribe>
      )}
    </FormSection>
  );
}
