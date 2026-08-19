'use client';

import { CornerDownRightIcon } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CurrencyInput } from '@/shared/forms/currency-input';
import { QuantityNumberField } from '@/shared/forms/quantity-number-field';
import type {
  BreakdownFlatRow,
  BreakdownTableMeta,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/breakdown/breakdown-table/breakdown-flat-rows';
import {
  BREAKDOWN_MAX_DISCOUNT_RATE,
  BREAKDOWN_MAX_QUANTITY,
  BREAKDOWN_MAX_TAX_RATE,
  isBreakdownUnitPriceAllowed,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/breakdown/breakdown-table/breakdown-table-layout';
import {
  UNIT_PRICE_MUST_BE_POSITIVE,
  UNIT_PRICE_ZERO_HINT,
} from '@/modules/documents/schemas/document/document-item';
import { formatMoney } from '@/shared/money/format-money';
import { createAppColumnHelper } from '@/shared/table/create-table';
import { BreakdownTableRowActions } from '@/modules/quotes/components/quote-form/quote-form-breakdown/breakdown/breakdown-table/breakdown-table-row-actions';
import { TableInputErrorTooltip } from '@/shared/table/table-input-error-tooltip';
import { cn } from '@/lib/utils';

function metaOf(table: { options: { meta?: unknown } }): BreakdownTableMeta {
  return table.options.meta as BreakdownTableMeta;
}

function DashCell() {
  return (
    <span
      className="text-muted-foreground block px-1 text-right font-mono text-sm tabular-nums"
      aria-hidden
    >
      —
    </span>
  );
}

const columnHelper = createAppColumnHelper<BreakdownFlatRow>();

export function createBreakdownColumns(idPrefix: string) {
  return columnHelper.columns([
    columnHelper.accessor('name', {
      header: () => (
        <Label required variant="table">
          Concepto
        </Label>
      ),
      cell: ({ row, table }) => {
        const item = row.original;
        const meta = metaOf(table);
        const error = meta.getFieldError(item, 'name');
        return (
          <div className={cn('flex min-w-0 items-center gap-1', item.depth === 1 && 'pl-4')}>
            {item.depth === 1 ? (
              <CornerDownRightIcon
                className="text-muted-foreground size-3.5 shrink-0"
                aria-hidden
              />
            ) : null}
            <TableInputErrorTooltip error={error} className="min-w-0 flex-1">
              <Input
                id={`${idPrefix}-${row.index}-name`}
                variant="ghost"
                underline
                value={item.name}
                aria-label="Concepto"
                aria-invalid={Boolean(error)}
                placeholder="Concepto"
                className="w-full min-w-0"
                onChange={(event) => {
                  const name = event.target.value;
                  if (item.depth === 0) meta.onUpdateParent(item.key, { name });
                  else if (item.parentKey) meta.onUpdateChild(item.parentKey, item.key, { name });
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' || item.depth !== 0) return;
                  event.preventDefault();
                  const index = meta.getRows().findIndex((entry) => entry.key === item.key);
                  if (index >= 0) meta.onInsertParentAfter(index);
                }}
              />
            </TableInputErrorTooltip>
          </div>
        );
      },
    }),
    columnHelper.accessor('quantity', {
      header: () => (
        <Label required variant="table">
          Cant.
        </Label>
      ),
      cell: ({ row, table }) => {
        const item = row.original;
        if (item.hasChildren) return <DashCell />;
        const meta = metaOf(table);
        const error = meta.getFieldError(item, 'quantity');
        return (
          <TableInputErrorTooltip error={error}>
            <QuantityNumberField
              id={`${idPrefix}-${row.index}-qty`}
              variant="ghost"
              underline
              value={item.quantity}
              max={BREAKDOWN_MAX_QUANTITY}
              aria-label="Cantidad"
              aria-invalid={Boolean(error)}
              className="w-full min-w-0"
              onValueChange={(quantity) => {
                if (item.depth === 0) meta.onUpdateParent(item.key, { quantity });
                else if (item.parentKey) meta.onUpdateChild(item.parentKey, item.key, { quantity });
              }}
            />
          </TableInputErrorTooltip>
        );
      },
    }),
    columnHelper.accessor('unitPrice', {
      header: () => (
        <Label required variant="table">
          V. Unitario
        </Label>
      ),
      cell: ({ row, table }) => {
        const item = row.original;
        if (item.hasChildren) return <DashCell />;
        const meta = metaOf(table);
        const error = meta.getFieldError(item, 'unitPrice');
        return (
          <TableInputErrorTooltip
            error={error}
            hint={error === UNIT_PRICE_MUST_BE_POSITIVE ? UNIT_PRICE_ZERO_HINT : undefined}
          >
            <CurrencyInput
              id={`${idPrefix}-${row.index}-price`}
              variant="ghost"
              underline
              value={item.unitPrice}
              aria-label="Valor unitario"
              aria-invalid={Boolean(error)}
              className="w-full min-w-0"
              isAllowed={(values) => isBreakdownUnitPriceAllowed(values.floatValue)}
              onValueChange={(unitPrice) => {
                if (item.depth === 0) meta.onUpdateParent(item.key, { unitPrice });
                else if (item.parentKey)
                  meta.onUpdateChild(item.parentKey, item.key, { unitPrice });
              }}
            />
          </TableInputErrorTooltip>
        );
      },
    }),
    columnHelper.accessor('discountRate', {
      header: 'Desc. %',
      cell: ({ row, table }) => {
        const item = row.original;
        if (item.hasChildren) return <DashCell />;
        const meta = metaOf(table);
        return (
          <QuantityNumberField
            id={`${idPrefix}-${row.index}-discount`}
            variant="ghost"
            underline
            kind="percent"
            nullable
            max={BREAKDOWN_MAX_DISCOUNT_RATE}
            value={item.discountRate}
            aria-label="Descuento %"
            className="w-full min-w-0"
            onValueChange={(discountRate) => {
              if (item.depth === 0) meta.onUpdateParent(item.key, { discountRate });
              else if (item.parentKey)
                meta.onUpdateChild(item.parentKey, item.key, {
                  discountRate,
                });
            }}
          />
        );
      },
    }),
    columnHelper.accessor('taxRate', {
      header: 'IVA %',
      cell: ({ row, table }) => {
        const item = row.original;
        if (item.hasChildren) return <DashCell />;
        const meta = metaOf(table);
        return (
          <QuantityNumberField
            id={`${idPrefix}-${row.index}-tax`}
            variant="ghost"
            underline
            max={BREAKDOWN_MAX_TAX_RATE}
            value={item.taxRate}
            aria-label="IVA %"
            className="w-full min-w-0"
            onValueChange={(taxRate) => {
              if (item.depth === 0) meta.onUpdateParent(item.key, { taxRate });
              else if (item.parentKey) meta.onUpdateChild(item.parentKey, item.key, { taxRate });
            }}
          />
        );
      },
    }),
    columnHelper.accessor('total', {
      header: 'Total',
      cell: ({ row }) => (
        <span className="block px-1 text-right font-mono text-sm whitespace-nowrap tabular-nums">
          {formatMoney(row.original.total, 'COP')}
        </span>
      ),
    }),
    columnHelper.display({
      id: 'actions',
      header: '',
      cell: ({ row, table }) => (
        <BreakdownTableRowActions item={row.original} meta={metaOf(table)} />
      ),
    }),
  ]);
}
