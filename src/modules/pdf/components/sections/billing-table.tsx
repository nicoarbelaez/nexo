import type { BillingItem, BillingSubItem } from '@/modules/pdf/types/quote';
import { formatMoney } from '@/shared/money/format-money';
import type { TableSize } from '@/modules/pdf/components/primitives/table';
import {
  DataTable,
  type DataTableColumn,
  type DataTableRow,
} from '@/modules/pdf/components/blocks/data-table';

type BillingRow = DataTableRow & {
  concept: string;
  cant?: number;
  unitPrice?: number;
  total?: number;
};

type Props = {
  items: BillingItem[];
  size?: TableSize;
  footerNote?: string;
};

function mapSubItem(sub: BillingSubItem): BillingRow {
  return {
    concept: sub.concept,
    cant: sub.cant,
    unitPrice: sub.unitPrice,
    total: sub.total,
  };
}

function mapItem(item: BillingItem): BillingRow {
  const hasSubItems = !!item.subItems?.length;
  const row: BillingRow = {
    concept: item.concept,
    cant: item.cant,
    unitPrice: item.unitPrice,
    total: hasSubItems
      ? undefined
      : item.unitPrice != null && item.cant != null
        ? item.unitPrice * item.cant
        : item.unitPrice,
  };
  if (hasSubItems) {
    row.subRows = item.subItems!.map(mapSubItem);
  }
  return row;
}

const columns: DataTableColumn<BillingRow>[] = [
  {
    key: 'concept',
    header: 'Concepto',
    align: 'left',
    widthClassName: 'w-full',
    render: (value) => value as React.ReactNode,
  },
  {
    key: 'cant',
    header: 'Cant.',
    align: 'center',
    widthClassName: 'w-16',
    render: (value) => (value != null ? `x${value}` : '-') as React.ReactNode,
  },
  {
    key: 'unitPrice',
    header: 'V. Unitario',
    align: 'right',
    widthClassName: 'w-32',
    numeric: true,
    render: (value) =>
      (value != null ? formatMoney(Number(value)) : '-') as React.ReactNode,
  },
  {
    key: 'total',
    header: 'Total',
    align: 'right',
    widthClassName: 'w-32',
    numeric: true,
    sumInFooter: true,
    sumFromChildren: true,
    render: (value) => formatMoney(Number(value ?? 0)),
    footerRender: (total) => formatMoney(total),
  },
];

export function BillingTable({ items, size = 'sm', footerNote }: Props) {
  return (
    <DataTable
      columns={columns}
      rows={items.map(mapItem)}
      size={size}
      footerLabel="Total"
      footerNote={footerNote}
    />
  );
}
