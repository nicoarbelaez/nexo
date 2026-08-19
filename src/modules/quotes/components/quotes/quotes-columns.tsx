'use client';

import Link from 'next/link';

import { DataGridColumnHeader } from '@/components/reui/data-grid/data-grid-column-header';
import { QuoteStatusBadge } from '@/modules/quotes/components/quote-detail/quote-status-badge';
import { formatMoney } from '@/shared/money/format-money';
import { moneyFromWire } from '@/shared/money/money-serialization';
import { formatQuoteNumber } from '@/modules/quotes/components/quotes/format/format-quote-number';
import type { DocumentListDto } from '@/modules/documents/mappers/document-list/document-list-mapper';
import { createAppColumnHelper } from '@/shared/table/create-table';
import { formatListDate } from '@/shared/table/entity-data-grid/query/format-list-date';

const columnHelper = createAppColumnHelper<DocumentListDto>();

/**
 * Only fields in `DOCUMENT_SORT_FIELDS` are sortable server-side. `client` is
 * a joined display name, not a document column, so it cannot be ordered by
 * the API and must not offer the sort affordance.
 */
export const quotesColumns = columnHelper.columns([
  columnHelper.accessor('number', {
    header: ({ column }) => <DataGridColumnHeader title="#" column={column} />,
    cell: (info) => (
      <span className="font-mono tabular-nums">
        {formatQuoteNumber(info.getValue())}
      </span>
    ),
    size: 90,
    meta: { headerTitle: '#' },
    enableSorting: true,
  }),
  columnHelper.accessor('title', {
    header: ({ column }) => (
      <DataGridColumnHeader title="Título" column={column} />
    ),
    cell: (info) => (
      <Link
        href={`/quotes/${info.row.original.id}`}
        className="font-medium text-foreground underline-offset-4 hover:underline"
      >
        {info.getValue()}
      </Link>
    ),
    size: 260,
    meta: { headerTitle: 'Título' },
    enableSorting: true,
    enableHiding: false,
  }),
  columnHelper.accessor((row) => row.clientDisplayName ?? '—', {
    id: 'client',
    header: 'Cliente',
    size: 200,
    meta: { headerTitle: 'Cliente' },
    enableSorting: false,
  }),
  // Displays `effectiveStatus` but sorts by the stored `status` column, which
  // is the only one the database can order by. A quote past `validUntil` reads
  // "Vencida" yet sorts among the "Enviada" rows; ordering by the computed
  // status would need a SQL expression in `buildOrderBy`.
  columnHelper.accessor('effectiveStatus', {
    id: 'status',
    header: ({ column }) => (
      <DataGridColumnHeader title="Estado" column={column} />
    ),
    cell: (info) => <QuoteStatusBadge status={info.getValue()} />,
    size: 130,
    meta: { headerTitle: 'Estado' },
    enableSorting: true,
  }),
  columnHelper.accessor('total', {
    header: ({ column }) => (
      <DataGridColumnHeader title="Total" column={column} />
    ),
    cell: (info) => (
      <span className="font-mono text-sm tabular-nums">
        {formatMoney(moneyFromWire(info.getValue()).toNumber())}
      </span>
    ),
    size: 140,
    meta: { headerTitle: 'Total' },
    enableSorting: true,
  }),
  columnHelper.accessor('issueDate', {
    header: ({ column }) => (
      <DataGridColumnHeader title="Emisión" column={column} />
    ),
    cell: (info) => (
      <span className="tabular-nums">{formatListDate(info.getValue())}</span>
    ),
    size: 130,
    meta: { headerTitle: 'Emisión' },
    enableSorting: true,
  }),
]);
