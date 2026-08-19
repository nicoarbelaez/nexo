import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableSubRow,
  TableHead,
  TableCell,
  TableSubCell,
  TableSubCellPrimary,
  TableFooterLabel,
} from '@/modules/pdf/components/primitives/table';
import type { TableSize } from '@/modules/pdf/components/primitives/table';

type Align = 'left' | 'center' | 'right';
type FooterRole = 'label' | 'sum' | 'empty';

export type DataTableRow = Record<string, unknown> & {
  subRows?: DataTableRow[];
};

export type DataTableColumn<T extends DataTableRow> = {
  key: keyof T & string;
  header: React.ReactNode;
  align?: Align;
  className?: string;
  headerClassName?: string;
  widthClassName?: string;
  render?: (_value: T[keyof T], _row: T) => React.ReactNode;
  numeric?: boolean;

  sumInFooter?: boolean;
  sumFromChildren?: boolean;
  footerRender?: (_total: number) => React.ReactNode;

  /**
   * Control explícito del footer por columna.
   * - label: muestra el texto de footerLabel
   * - sum: muestra el total de esa columna
   * - empty: deja la celda vacía
   *
   * Si no lo defines:
   * - la primera columna => label
   * - las columnas con sumInFooter => sum
   * - el resto => empty
   */
  footerRole?: FooterRole;
};

type DataTableProps<T extends DataTableRow> = {
  columns: DataTableColumn<T>[];
  rows: T[];
  size?: TableSize;
  footerLabel?: React.ReactNode;
  showFooter?: boolean;
  subRowsKey?: keyof T & string;
  className?: string;
  footerNote?: string;
};

function toNumber(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;

  if (typeof value === 'string') {
    const cleaned = value.replace(/[^\d-]/g, '');
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function aggregateRows<T extends DataTableRow>(
  rows: T[],
  columns: DataTableColumn<T>[],
  subRowsKey: keyof T & string,
): T[] {
  return rows.map((row) => {
    const children = (row[subRowsKey] as T[] | undefined) ?? [];

    const normalizedChildren = children.length
      ? aggregateRows(children, columns, subRowsKey)
      : children;

    const next: T = {
      ...row,
      ...(children.length ? { [subRowsKey]: normalizedChildren } : {}),
    } as T;

    if (normalizedChildren.length) {
      for (const column of columns) {
        if (!column.sumFromChildren) continue;

        const childTotal = normalizedChildren.reduce((acc, child) => {
          return acc + toNumber(child[column.key]);
        }, 0);

        next[column.key] = childTotal as unknown as T[keyof T & string];
      }
    }

    return next;
  });
}

function calculateFooterTotals<T extends DataTableRow>(
  rows: T[],
  columns: DataTableColumn<T>[],
): Record<string, number> {
  const totals: Record<string, number> = {};

  for (const column of columns) {
    if (!column.sumInFooter) continue;

    totals[column.key] = rows.reduce((acc, row) => {
      return acc + toNumber(row[column.key]);
    }, 0);
  }

  return totals;
}

function getAlignClass(align?: Align) {
  if (align === 'left') return 'text-left';
  if (align === 'center') return 'text-center';
  return 'text-right';
}

function getFooterRole<T extends DataTableRow>(
  column: DataTableColumn<T>,
  index: number,
): FooterRole {
  if (column.footerRole) return column.footerRole;
  if (index === 0) return 'label';
  if (column.sumInFooter) return 'sum';
  return 'empty';
}

export function DataTable<T extends DataTableRow>({
  columns,
  rows,
  size = 'md',
  footerLabel = 'Total',
  showFooter = true,
  subRowsKey = 'subRows' as keyof T & string,
  className = '',
  footerNote,
}: DataTableProps<T>) {
  const normalizedRows = aggregateRows(rows, columns, subRowsKey);
  const footerTotals = calculateFooterTotals(normalizedRows, columns);

  return (
    <>
      <Table size={size} className={className}>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead
                key={column.key}
                className={[
                  column.widthClassName ?? '',
                  getAlignClass(column.align),
                  column.headerClassName ?? '',
                ].join(' ')}
              >
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {normalizedRows.map((row, rowIndex) => {
            const children = (row[subRowsKey] as T[] | undefined) ?? [];

            return (
              <React.Fragment key={rowIndex}>
                <TableRow>
                  {columns.map((column, columnIndex) => {
                    const value = row[column.key];
                    const content = column.render
                      ? column.render(value, row)
                      : ((value as React.ReactNode) ?? '-');

                    const isFirst = columnIndex === 0;

                    return (
                      <TableCell
                        key={column.key}
                        className={[
                          column.widthClassName ?? '',
                          getAlignClass(column.align),
                          column.className ?? '',
                          column.numeric
                            ? 'whitespace-nowrap tabular-nums'
                            : '',
                          isFirst ? 'text-left' : '',
                        ].join(' ')}
                      >
                        {content}
                      </TableCell>
                    );
                  })}
                </TableRow>

                {children.map((subRow, subIndex) => (
                  <TableSubRow key={`${rowIndex}-sub-${subIndex}`}>
                    {columns.map((column, columnIndex) => {
                      const value = subRow[column.key];
                      const content = column.render
                        ? column.render(value, subRow)
                        : ((value as React.ReactNode) ?? '-');

                      const isFirst = columnIndex === 0;

                      if (isFirst) {
                        return (
                          <TableSubCellPrimary
                            key={column.key}
                            className={[
                              column.widthClassName ?? '',
                              column.className ?? '',
                            ].join(' ')}
                          >
                            {content}
                          </TableSubCellPrimary>
                        );
                      }

                      return (
                        <TableSubCell
                          key={column.key}
                          className={[
                            column.widthClassName ?? '',
                            getAlignClass(column.align),
                            column.className ?? '',
                            column.numeric
                              ? 'whitespace-nowrap tabular-nums'
                              : '',
                          ].join(' ')}
                        >
                          {content}
                        </TableSubCell>
                      );
                    })}
                  </TableSubRow>
                ))}
              </React.Fragment>
            );
          })}
        </TableBody>

        {showFooter && (
          <TableFooter>
            <TableRow>
              {columns.map((column, index) => {
                const role = getFooterRole(column, index);

                if (role === 'label') {
                  return (
                    <TableFooterLabel key={column.key}>
                      {footerLabel}
                    </TableFooterLabel>
                  );
                }

                if (role === 'sum') {
                  const total = footerTotals[column.key];

                  return (
                    <TableCell
                      key={column.key}
                      className={[
                        'text-brand-600 px-3 font-bold whitespace-nowrap tabular-nums',
                        getAlignClass(column.align ?? 'right'),
                        column.className ?? '',
                      ].join(' ')}
                    >
                      {column.footerRender
                        ? column.footerRender(total)
                        : total.toLocaleString('es-CO')}
                    </TableCell>
                  );
                }

                return (
                  <TableCell key={column.key} className="px-3 text-slate-600">
                    &nbsp;
                  </TableCell>
                );
              })}
            </TableRow>
          </TableFooter>
        )}
      </Table>
      {footerNote && (
        <div className="text-3xs mt-2 flex gap-1 text-slate-400 italic">
          <span>*</span>
          <div className="flex-1">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {footerNote}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </>
  );
}
