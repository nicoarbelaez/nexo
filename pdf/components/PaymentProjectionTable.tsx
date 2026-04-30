import type { PaymentProjection, PaymentRow } from '@/pdf/schemas/quote';
import { formatCOP } from '@/pdf/utils/format';
import type { TableSize } from '@/pdf/ui/Table';
import {
  DataTable,
  type DataTableColumn,
  type DataTableRow,
} from '@/pdf/components/shared/DataTable';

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
        formatCOP(Number(value ?? 0)),
      footerRender: (total: number) => formatCOP(total),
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
