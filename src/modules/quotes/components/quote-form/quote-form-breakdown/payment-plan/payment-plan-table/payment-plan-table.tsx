'use client';

import { useId, useMemo, useRef } from 'react';
import { flexRender } from '@tanstack/react-table';

import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import {
  paymentPlanColumnSum,
  paymentPlanHitoColumnsGrandTotal,
  paymentPlanRowsTotalSum,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-sums';
import { useDragToScroll } from '@/shared/hooks/use-drag-to-scroll';
import type {
  PaymentPlanBasis,
  PaymentPlanCellForm,
  PaymentPlanColumnForm,
  PaymentPlanRowForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';
import {
  createPaymentPlanColumns,
  type PaymentPlanTableMeta,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-table/payment-plan-table-columns';
import { paymentPlanColWidthClass } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-table/payment-plan-table-layout';
import { useAppTable } from '@/shared/table/create-table';

/** Structural signature: only `key:basis` pairs — header text changes must NOT rebuild column defs (D7). */
export function paymentPlanColumnsSignature(columns: PaymentPlanColumnForm[]): string {
  return columns.map((column) => `${column.key}:${column.basis}`).join('|');
}

type PaymentPlanTableProps = {
  columns: PaymentPlanColumnForm[];
  rows: PaymentPlanRowForm[];
  /** Breakdown quote total — payment-plan row totals should match this. */
  breakdownReferenceTotal: number;
  onAddRow: () => void;
  onRemoveRow: (rowKey: string) => void;
  onUpdateRowConcept: (rowKey: string, concept: string) => void;
  onUpdateRowTotal: (rowKey: string, total: number) => void;
  onUpdateCell: (rowKey: string, columnKey: string, cell: PaymentPlanCellForm) => void;
  onUpdateColumnHeader: (key: string, header: string) => void;
  onUpdateColumnBasis: (key: string, basis: PaymentPlanBasis) => void;
  onRemoveColumn: (key: string) => void;
  /** `errorMap.onSubmit.fields`, read once by the section and passed down. */
  fieldErrors: Record<string, string>;
};

export function PaymentPlanTable({
  columns,
  rows,
  breakdownReferenceTotal,
  onAddRow,
  onRemoveRow,
  onUpdateRowConcept,
  onUpdateRowTotal,
  onUpdateCell,
  onUpdateColumnHeader,
  onUpdateColumnBasis,
  onRemoveColumn,
  fieldErrors,
}: PaymentPlanTableProps) {
  const idPrefix = useId();
  const dragScrollRef = useRef<HTMLDivElement>(null);
  useDragToScroll(dragScrollRef);
  const signature = paymentPlanColumnsSignature(columns);
  const columnDefs = useMemo(
    () => createPaymentPlanColumns(columns, idPrefix),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- structural signature is the intended dep, not `columns` itself (D7)
    [signature, idPrefix],
  );

  const columnSums = useMemo(
    () => new Map(columns.map((column) => [column.key, paymentPlanColumnSum(rows, column)])),
    [rows, columns],
  );
  const rowsTotalSum = useMemo(() => paymentPlanRowsTotalSum(rows), [rows]);
  const hitoColumnsGrandTotal = useMemo(
    () => paymentPlanHitoColumnsGrandTotal(rows, columns),
    [rows, columns],
  );

  const meta: PaymentPlanTableMeta = {
    getColumns: () => columns,
    onUpdateColumnHeader,
    onUpdateColumnBasis,
    onRemoveColumn,
    onUpdateRowConcept,
    onUpdateRowTotal,
    onUpdateCell,
    onRemoveRow,
    onAddRow,
    getColumnSum: (columnKey) => columnSums.get(columnKey) ?? 0,
    hitoColumnsGrandTotal,
    getRowsTotalSum: () => rowsTotalSum,
    breakdownReferenceTotal,
    getConceptError: (rowIndex) =>
      fieldErrors[`paymentPlan.rows[${rowIndex}].concept`],
    getColumnHeaderError: (columnKey) => {
      const columnIndex = columns.findIndex((c) => c.key === columnKey);
      if (columnIndex < 0) return undefined;
      return fieldErrors[`paymentPlan.columns[${columnIndex}].header`];
    },
    getCellError: (rowIndex, columnKey) => {
      const basis = columns.find((c) => c.key === columnKey)?.basis;
      if (!basis) return undefined;
      return fieldErrors[
        `paymentPlan.rows[${rowIndex}].cells.${columnKey}.${basis}`
      ];
    },
  };

  const table = useAppTable({
    data: rows,
    columns: columnDefs,
    getRowId: (row) => row.key,
    meta,
  });

  return (
    <div className="flex w-full min-w-0 flex-col">
      <ScrollArea
        orientation="horizontal"
        viewportRef={dragScrollRef}
        className="w-full min-w-0 **:data-[slot=table-container]:w-full **:data-[slot=table-container]:overflow-visible"
      >
        <Table className="w-full">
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
                      header.column.id !== 'concept' && 'text-right',
                      paymentPlanColWidthClass(header.column.id),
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
                      cell.column.id !== 'concept' && 'text-right',
                      cell.column.id === 'concept' && 'overflow-hidden',
                      paymentPlanColWidthClass(cell.column.id),
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            {table.getFooterGroups().map((footerGroup) => (
              <TableRow
                key={footerGroup.id}
                className="border-border bg-muted/20 hover:bg-muted/20 border-t"
              >
                {footerGroup.headers.map((footer) => (
                  <TableCell
                    key={footer.id}
                    className={cn(
                      'p-1 align-middle',
                      footer.column.id !== 'concept' && 'text-right',
                      paymentPlanColWidthClass(footer.column.id),
                    )}
                  >
                    {footer.isPlaceholder
                      ? null
                      : flexRender(footer.column.columnDef.footer, footer.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableFooter>
        </Table>
      </ScrollArea>
    </div>
  );
}
