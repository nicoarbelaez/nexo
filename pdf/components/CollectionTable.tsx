import React from 'react';
import type { CollectionItem } from '@/pdf/schemas/collection';
import { formatCOP } from '@/pdf/utils/format';
import {
  DataTable,
  type DataTableColumn,
  type DataTableRow,
} from '@/pdf/components/shared/DataTable';

type CollectionRow = DataTableRow & {
  desc: string;
  cant?: string | number;
  val?: number;
  payment?: number;
};

type Props = { items: CollectionItem[] };

function mapItem(item: CollectionItem): CollectionRow {
  const row: CollectionRow = {
    desc: item.desc,
    cant: item.cant,
    val: item.val,
    payment: item.payment,
  };
  if (item.subItems?.length) {
    row.subRows = item.subItems.map(mapItem);
  }
  return row;
}

const columns: DataTableColumn<CollectionRow>[] = [
  {
    key: 'desc',
    header: 'Descripción del Servicio',
    align: 'left',
    widthClassName: 'w-full',
    render: (value) => value as React.ReactNode,
  },
  {
    key: 'val',
    header: 'Valor Total',
    align: 'right',
    widthClassName: 'w-32',
    numeric: true,
    sumInFooter: true,
    sumFromChildren: true,
    render: (value) => formatCOP(Number(value ?? 0)),
    footerRender: (total) => formatCOP(total),
  },
  {
    key: 'cant',
    header: 'Cant.',
    align: 'center',
    widthClassName: 'w-16',
    render: (value) => (value ?? '-') as React.ReactNode,
  },
  {
    key: 'payment',
    header: 'Anticipo',
    align: 'right',
    widthClassName: 'w-32',
    numeric: true,
    sumInFooter: true,
    sumFromChildren: true,
    render: (value) => formatCOP(Number(value ?? 0)),
    footerRender: (total) => formatCOP(total),
  },
];

export function CollectionTable({ items }: Props) {
  return (
    <DataTable
      columns={columns}
      rows={items.map(mapItem)}
      footerLabel="Totales"
    />
  );
}
