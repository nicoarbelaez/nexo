'use client';

import Link from 'next/link';

import { Badge } from '@/components/reui/badge';
import { DataGridColumnHeader } from '@/components/reui/data-grid/data-grid-column-header';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  clientInitials,
  clientStatusBadgeVariant,
  clientStatusLabel,
} from '@/modules/clients/lib/client-ui-helpers';
import type { ClientDto } from '@/modules/clients/mappers/client-mapper';
import { createAppColumnHelper } from '@/shared/table/create-table';
import { formatListDate } from '@/shared/table/entity-data-grid/query/format-list-date';

const columnHelper = createAppColumnHelper<ClientDto>();

/**
 * Only `displayName`, `status` and `createdAt` are sortable: they are the
 * fields `CLIENT_SORT_FIELDS` allows the API to order by. A column the server
 * cannot sort must not offer the affordance.
 */
export const clientsColumns = columnHelper.columns([
  columnHelper.accessor('displayName', {
    header: ({ column }) => (
      <DataGridColumnHeader title="Cliente" column={column} />
    ),
    cell: (info) => {
      const client = info.row.original;
      return (
        <Link
          href={`/clients/${client.id}`}
          className="flex items-center gap-3 underline-offset-4 hover:underline"
        >
          <Avatar className="size-8">
            {client.logoUrl ? <AvatarImage src={client.logoUrl} alt="" /> : null}
            <AvatarFallback className="bg-primary/15 text-primary text-xs">
              {clientInitials(client.displayName)}
            </AvatarFallback>
          </Avatar>
          <span className="min-w-0">
            <span className="block truncate font-medium text-foreground">
              {client.displayName}
            </span>
            {client.email ? (
              <span className="block truncate text-xs text-muted-foreground">
                {client.email}
              </span>
            ) : null}
          </span>
        </Link>
      );
    },
    size: 280,
    meta: { headerTitle: 'Cliente' },
    enableSorting: true,
    enableHiding: false,
  }),
  columnHelper.accessor('taxIdDisplay', {
    header: 'NIT / Documento',
    cell: (info) => (
      <span className="font-mono text-sm tabular-nums">{info.getValue()}</span>
    ),
    size: 160,
    meta: { headerTitle: 'NIT / Documento' },
    enableSorting: false,
  }),
  columnHelper.accessor((row) => row.phone ?? '—', {
    id: 'phone',
    header: 'Teléfono',
    cell: (info) => (
      <span className="font-mono text-sm tabular-nums">{info.getValue()}</span>
    ),
    size: 150,
    meta: { headerTitle: 'Teléfono' },
    enableSorting: false,
  }),
  columnHelper.accessor('status', {
    header: ({ column }) => (
      <DataGridColumnHeader title="Estado" column={column} />
    ),
    cell: (info) => (
      <Badge variant={clientStatusBadgeVariant(info.getValue())}>
        {clientStatusLabel(info.getValue())}
      </Badge>
    ),
    size: 120,
    meta: { headerTitle: 'Estado' },
    enableSorting: true,
  }),
  columnHelper.accessor('createdAt', {
    header: ({ column }) => (
      <DataGridColumnHeader title="Creado" column={column} />
    ),
    cell: (info) => (
      <span className="tabular-nums">{formatListDate(info.getValue())}</span>
    ),
    size: 130,
    meta: { headerTitle: 'Creado' },
    enableSorting: true,
  }),
]);
