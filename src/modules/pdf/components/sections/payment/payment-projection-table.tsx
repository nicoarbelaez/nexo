import type { PaymentProjection, PaymentRow } from '@/modules/pdf/types/quote';
import { formatMoney } from '@/shared/money/format-money';
import type { TableSize } from '@/modules/pdf/components/primitives/table';
import {
  DataTable,
  type DataTableColumn,
  type DataTableRow,
} from '@/modules/pdf/components/blocks/data-table';

type ProjectionRow = DataTableRow & { concept: string };

type Props = PaymentProjection & { size?: TableSize };

function mapRow(row: PaymentRow): ProjectionRow {
  const mapped: ProjectionRow = {
    concept: row.concept,
    ...(row.values as Record<string, number>),
  };
  if (row.subRows?.length) {
    mapped.subRows = row.subRows.map(mapRow);
  }
  return mapped;
}

export function PaymentProjectionTable({
  columns,
  rows,
  size = 'sm',
  note,
}: Props) {
  const dtColumns: DataTableColumn<ProjectionRow>[] = [
    {
      key: 'concept',
      header: 'Concepto',
      align: 'left',
      widthClassName: 'w-full',
      render: (value) => value as React.ReactNode,
    },
    ...columns.map((col) => ({
      key: col.key as keyof ProjectionRow & string,
      header: col.header,
      align: 'right' as const,
      widthClassName: 'w-32',
      numeric: true,
      sumInFooter: true,
      render: (value: ProjectionRow[keyof ProjectionRow]) =>
        formatMoney(Number(value ?? 0)),
      footerRender: (total: number) => formatMoney(total),
    })),
  ];

  const dtRows: ProjectionRow[] = rows.map(mapRow);

  return (
    <DataTable
      columns={dtColumns}
      rows={dtRows}
      size={size}
      footerLabel="Total"
      footerNote={note}
    />
  );
}
