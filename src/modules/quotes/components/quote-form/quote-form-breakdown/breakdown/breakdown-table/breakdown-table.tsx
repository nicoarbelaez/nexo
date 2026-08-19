'use client';

import { useId, useMemo, useRef } from 'react';
import { PlusIcon } from 'lucide-react';
import { flexRender } from '@tanstack/react-table';

import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { createBreakdownColumns } from '@/modules/quotes/components/quote-form/quote-form-breakdown/breakdown/breakdown-table/breakdown-table-columns';
import {
  toBreakdownFlatRows,
  type BreakdownFlatRowField,
  type BreakdownTableMeta,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/breakdown/breakdown-table/breakdown-flat-rows';
import type {
  BreakdownLeafForm,
  BreakdownParentForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/item-keys';
import { breakdownColWidthClass } from '@/modules/quotes/components/quote-form/quote-form-breakdown/breakdown/breakdown-table/breakdown-table-layout';
import {
  breakdownLeafSubmitIndex,
  breakdownRowSubmitIndex,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/tables-sync/breakdown/breakdown-persist';
import { tableTotal } from '@/modules/quotes/components/quote-form/quote-form-breakdown/tables-sync/breakdown/breakdown-totals';
import { formatMoney } from '@/shared/money/format-money';
import { useDragToScroll } from '@/shared/hooks/use-drag-to-scroll';
import { useAppTable } from '@/shared/table/create-table';

type BreakdownTableProps = {
  rows: BreakdownParentForm[];
  onRowsChange: (rows: BreakdownParentForm[]) => void;
  onAddParent: () => void;
  onAddChild: (parentKey: string) => void;
  onRemoveParent: (key: string) => void;
  onRemoveChild: (parentKey: string, childKey: string) => void;
  onInsertParentAfter: (index: number) => void;
  onUpdateParent: (key: string, patch: Partial<BreakdownParentForm>) => void;
  onUpdateChild: (parentKey: string, childKey: string, patch: Partial<BreakdownLeafForm>) => void;
  /** `errorMap.onSubmit.fields`, read once by the section and passed down. */
  fieldErrors: Record<string, string>;
  /** This table's index in the validated `items` array, or `null` if it won't submit. */
  itemIndex: number | null;
};

export function BreakdownTable({
  rows,
  onAddParent,
  onAddChild,
  onRemoveParent,
  onRemoveChild,
  onInsertParentAfter,
  onUpdateParent,
  onUpdateChild,
  fieldErrors,
  itemIndex,
}: BreakdownTableProps) {
  const flat = useMemo(() => toBreakdownFlatRows(rows), [rows]);

  const idPrefix = useId();
  const dragScrollRef = useRef<HTMLDivElement>(null);
  useDragToScroll(dragScrollRef);
  const columns = useMemo(() => createBreakdownColumns(idPrefix), [idPrefix]);

  function getFieldError(
    row: ReturnType<typeof toBreakdownFlatRows>[number],
    field: BreakdownFlatRowField,
  ): string | undefined {
    if (itemIndex == null) return undefined;

    if (row.depth === 0) {
      const rowIdx = rows.findIndex((entry) => entry.key === row.key);
      if (rowIdx < 0) return undefined;
      const submitRowIndex = breakdownRowSubmitIndex(rows, rowIdx);
      if (submitRowIndex == null) return undefined;
      return fieldErrors[`items[${itemIndex}].children[${submitRowIndex}].${field}`];
    }

    if (!row.parentKey) return undefined;
    const parentIdx = rows.findIndex((entry) => entry.key === row.parentKey);
    if (parentIdx < 0) return undefined;
    const submitRowIndex = breakdownRowSubmitIndex(rows, parentIdx);
    if (submitRowIndex == null) return undefined;
    const parent = rows[parentIdx]!;
    const leafIdx = parent.children.findIndex((child) => child.key === row.key);
    if (leafIdx < 0) return undefined;
    const submitLeafIndex = breakdownLeafSubmitIndex(parent.children, leafIdx);
    if (submitLeafIndex == null) return undefined;
    return fieldErrors[
      `items[${itemIndex}].children[${submitRowIndex}].children[${submitLeafIndex}].${field}`
    ];
  }

  const meta: BreakdownTableMeta = {
    getRows: () => rows,
    onAddChild,
    onRemoveParent,
    onRemoveChild,
    onInsertParentAfter,
    onUpdateParent,
    onUpdateChild,
    getFieldError,
  };

  const table = useAppTable({
    data: flat,
    columns,
    getRowId: (row) => row.key,
    meta,
  });

  const cardTotal = tableTotal(rows);

  return (
    <div className="flex w-full min-w-0 flex-col">
      <ScrollArea
        orientation="horizontal"
        viewportRef={dragScrollRef}
        className="w-full min-w-0 **:data-[slot=table-container]:w-full **:data-[slot=table-container]:overflow-visible"
      >
        {/* `table-fixed` + `w-full` fills the card. `min-w-160` is the
            original floor: below that, ScrollArea (not native overflow). */}
        <Table className="w-full min-w-160 table-fixed">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="border-border bg-muted/40 hover:bg-muted/40 border-b"
              >
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={cn(
                      'text-muted-foreground px-1',
                      header.column.id !== 'name' && 'text-right',
                      breakdownColWidthClass(header.column.id),
                    )}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      'p-1 align-middle',
                      cell.column.id !== 'name' && 'text-right',
                      cell.column.id === 'name' && 'min-w-0 overflow-hidden',
                      cell.column.id === 'unitPrice' && 'min-w-0',
                      cell.column.id === 'total' && 'overflow-visible',
                      breakdownColWidthClass(cell.column.id),
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
      <div className="border-border flex min-w-0 items-center justify-between gap-3 border-t px-2 py-1.5">
        <Button type="button" variant="ghost" size="sm" className="min-h-11" onClick={onAddParent}>
          <PlusIcon className="size-4" aria-hidden />
          Agregar fila
        </Button>
        <p className="flex shrink-0 items-baseline gap-2">
          <span className="text-muted-foreground text-sm font-medium">TOTAL</span>
          <span className="text-primary font-mono text-sm font-semibold whitespace-nowrap tabular-nums">
            {formatMoney(cardTotal)}
          </span>
        </p>
      </div>
    </div>
  );
}
