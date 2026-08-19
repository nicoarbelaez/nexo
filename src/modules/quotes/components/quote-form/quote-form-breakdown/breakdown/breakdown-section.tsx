'use client';

import { useEffect } from 'react';
import { PlusIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
import { BreakdownCard } from '@/modules/quotes/components/quote-form/quote-form-breakdown/breakdown/breakdown-card';
import {
  emptyBreakdownTable,
  MAX_BREAKDOWN_TABLES,
  MIN_BREAKDOWN_TABLES,
  type BreakdownTableForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/item-keys';
import {
  breakdownItemSubmitIndex,
  itemsToTables,
  tablesToItems,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/tables-sync/breakdown/breakdown-persist';
import { selectQuoteFormFieldErrors } from '@/modules/quotes/lib/quote-form-error-map';
import { breakdownTablesLines } from '@/modules/quotes/components/quote-form/quote-form-breakdown/tables-sync/breakdown/breakdown-totals';
import { PaymentPlanSection } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-section';
import type {
  QuoteFormApi,
} from '@/modules/quotes/components/quote-form/use-quote-form';
import type { QuoteFormItem } from '@/modules/quotes/components/quote-form/quote-form-defaults';
import { useFormSectionSync } from '@/shared/forms/section/section-sync/use-form-section-sync';
import { FormSection } from '@/shared/forms/section/form-section/form-section';
import { useQuoteBreakdownStore } from '@/shared/stores/quote-breakdown-store';

type QuoteFormBreakdownSectionProps = {
  form: QuoteFormApi;
};

export function QuoteFormBreakdownSection({
  form,
}: QuoteFormBreakdownSectionProps) {
  const { state: tables, commit } = useFormSectionSync<
    BreakdownTableForm[],
    QuoteFormItem[]
  >({
    form,
    field: 'items',
    fromField: itemsToTables,
    normalize: (next) => {
      const capped = next.slice(0, MAX_BREAKDOWN_TABLES);
      return capped.length >= MIN_BREAKDOWN_TABLES
        ? capped
        : [emptyBreakdownTable()];
    },
    toField: (state) => tablesToItems(state),
  });

  // Single source of truth for the live breakdown total: pushed on every
  // edit (and once on mount), independent of `tablesToItems`'s
  // name-required persistence filter — see `useQuoteBreakdownStore`.
  useEffect(() => {
    useQuoteBreakdownStore.getState().setBreakdownLines(breakdownTablesLines(tables));
  }, [tables]);

  function addTable() {
    if (tables.length >= MAX_BREAKDOWN_TABLES) return;
    commit([...tables, emptyBreakdownTable()]);
  }

  function removeTable(key: string) {
    if (tables.length <= MIN_BREAKDOWN_TABLES) return;
    commit(tables.filter((entry) => entry.key !== key));
  }

  const canRemoveTable = tables.length > MIN_BREAKDOWN_TABLES;

  return (
    <>
      <FormSection
        title="Desglose de la cotización"
        description="Tablas con icono, título e ítems anidados (máx. 6 tablas)."
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-11 shrink-0"
            disabled={tables.length >= MAX_BREAKDOWN_TABLES}
            onClick={addTable}
          >
            <PlusIcon className="size-4" aria-hidden />
            Agregar
          </Button>
        }
      >
        <form.Subscribe selector={selectQuoteFormFieldErrors}>
          {(fieldErrors) => (
            <>
              {fieldErrors['items'] ? (
                <FieldError
                  errors={[{ message: fieldErrors['items'] }]}
                  className="px-4 pt-3"
                />
              ) : null}
              <div className="flex flex-col gap-3 p-3 sm:p-4">
                {tables.map((table, tableIndex) => (
                  <BreakdownCard
                    key={table.key}
                    table={table}
                    fieldErrors={fieldErrors}
                    itemIndex={breakdownItemSubmitIndex(tables, tableIndex)}
                    onChange={(nextTable) =>
                      commit(
                        tables.map((entry) =>
                          entry.key === nextTable.key ? nextTable : entry,
                        ),
                      )
                    }
                    onRemove={
                      canRemoveTable
                        ? () => removeTable(table.key)
                        : undefined
                    }
                  />
                ))}
              </div>
            </>
          )}
        </form.Subscribe>
      </FormSection>
      <PaymentPlanSection form={form} />
    </>
  );
}
