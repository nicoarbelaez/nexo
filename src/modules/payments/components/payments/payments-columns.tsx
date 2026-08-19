'use client';

import { Badge } from '@/components/reui/badge';
import { DataGridColumnHeader } from '@/components/reui/data-grid/data-grid-column-header';
import type { PaymentDto } from '@/modules/payments/mappers/payment-mapper';
import { formatMoneyFromWire } from '@/shared/money/format-money';
import { createAppColumnHelper } from '@/shared/table/create-table';
import { formatListDate } from '@/shared/table/entity-data-grid/query/format-list-date';

const columnHelper = createAppColumnHelper<PaymentDto>();

const METHOD_LABELS: Record<PaymentDto['method'], string> = {
  cash: 'Efectivo',
  bank_transfer: 'Transferencia',
  card: 'Tarjeta',
  check: 'Cheque',
  other: 'Otro',
};

/** Only fields in `PAYMENT_SORT_FIELDS` are sortable — the API allowlist. */
export const paymentsColumns = columnHelper.columns([
  columnHelper.accessor('direction', {
    header: 'Dirección',
    cell: (info) => (
      <Badge variant={info.getValue() === 'inbound' ? 'default' : 'secondary'}>
        {info.getValue() === 'inbound' ? 'Entrante' : 'Saliente'}
      </Badge>
    ),
    size: 110,
    meta: { headerTitle: 'Dirección' },
    enableSorting: false,
  }),
  columnHelper.accessor('paidAt', {
    header: ({ column }) => <DataGridColumnHeader title="Fecha" column={column} />,
    cell: (info) => (
      <span className="tabular-nums">{formatListDate(info.getValue())}</span>
    ),
    size: 120,
    meta: { headerTitle: 'Fecha' },
    enableSorting: true,
  }),
  columnHelper.accessor('amount', {
    header: ({ column }) => <DataGridColumnHeader title="Monto" column={column} />,
    cell: (info) => (
      <span className="font-mono text-sm tabular-nums">
        {formatMoneyFromWire(info.getValue(), info.row.original.currencyCode)}
      </span>
    ),
    size: 150,
    meta: { headerTitle: 'Monto' },
    enableSorting: true,
  }),
  columnHelper.accessor('allocatedAmount', {
    header: 'Asignado',
    cell: (info) => (
      <span className="font-mono text-sm tabular-nums text-muted-foreground">
        {formatMoneyFromWire(info.getValue(), info.row.original.currencyCode)}
      </span>
    ),
    size: 130,
    meta: { headerTitle: 'Asignado' },
    enableSorting: false,
  }),
  columnHelper.accessor('method', {
    header: 'Método',
    cell: (info) => <span className="text-sm">{METHOD_LABELS[info.getValue()]}</span>,
    size: 130,
    meta: { headerTitle: 'Método' },
    enableSorting: false,
  }),
  columnHelper.accessor('createdAt', {
    header: ({ column }) => <DataGridColumnHeader title="Creado" column={column} />,
    cell: (info) => (
      <span className="tabular-nums">{formatListDate(info.getValue())}</span>
    ),
    size: 130,
    meta: { headerTitle: 'Creado' },
    enableSorting: true,
  }),
]);
