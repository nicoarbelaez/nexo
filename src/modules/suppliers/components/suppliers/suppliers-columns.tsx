'use client';

import Link from 'next/link';

import { DataGridColumnHeader } from '@/components/reui/data-grid/data-grid-column-header';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { clientInitials } from '@/modules/clients/lib/client-ui-helpers';
import type { SupplierDto } from '@/modules/suppliers/mappers/supplier-mapper';
import { createAppColumnHelper } from '@/shared/table/create-table';
import { formatListDate } from '@/shared/table/entity-data-grid/query/format-list-date';

const columnHelper = createAppColumnHelper<SupplierDto>();

/** Only fields in `SUPPLIER_SORT_FIELDS` are sortable — the API allowlist. */
export const suppliersColumns = columnHelper.columns([
  columnHelper.accessor('displayName', {
    header: ({ column }) => (
      <DataGridColumnHeader title="Proveedor" column={column} />
    ),
    cell: (info) => {
      const supplier = info.row.original;
      return (
        <Link
          href={`/suppliers/${supplier.id}`}
          className="flex items-center gap-3 underline-offset-4 hover:underline"
        >
          <Avatar className="size-8">
            <AvatarFallback className="bg-primary/15 text-primary text-xs">
              {clientInitials(supplier.displayName)}
            </AvatarFallback>
          </Avatar>
          <span className="min-w-0">
            <span className="block truncate font-medium text-foreground">
              {supplier.displayName}
            </span>
            {supplier.email ? (
              <span className="block truncate text-xs text-muted-foreground">
                {supplier.email}
              </span>
            ) : null}
          </span>
        </Link>
      );
    },
    size: 280,
    meta: { headerTitle: 'Proveedor' },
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
  columnHelper.accessor((row) => row.bankName ?? '—', {
    id: 'bankName',
    header: 'Banco',
    cell: (info) => <span className="text-sm">{info.getValue()}</span>,
    size: 150,
    meta: { headerTitle: 'Banco' },
    enableSorting: false,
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
