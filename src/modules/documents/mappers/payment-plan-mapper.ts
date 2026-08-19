import type {
  DocumentPaymentCell,
  DocumentPaymentColumn,
  DocumentPaymentRow,
} from '@/generated/prisma';

import { decimalToNumber } from '@/modules/documents/mappers/decimal';
import { moneyToWire } from '@/shared/money/money-serialization';

export type DocumentPaymentPlanColumnDto = {
  id: string;
  position: number;
  key: string;
  header: string;
  basis: DocumentPaymentColumn['basis'];
};

export type DocumentPaymentPlanCellDto = {
  id: string;
  columnKey: string;
  percent: number | null;
  amount: string;
};

export type DocumentPaymentPlanRowDto = {
  id: string;
  position: number;
  concept: string;
  total: string;
  cells: DocumentPaymentPlanCellDto[];
};

export type DocumentPaymentPlanDto = {
  columns: DocumentPaymentPlanColumnDto[];
  rows: DocumentPaymentPlanRowDto[];
};

export type DocumentPaymentPlanSource = {
  paymentColumns?: DocumentPaymentColumn[];
  paymentRows?: (DocumentPaymentRow & {
    cells?: (DocumentPaymentCell & { column?: DocumentPaymentColumn })[];
  })[];
};

export function toDocumentPaymentPlanDto(
  row: DocumentPaymentPlanSource,
): DocumentPaymentPlanDto {
  return {
    columns: (row.paymentColumns ?? [])
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((column) => ({
        id: column.id,
        position: column.position,
        key: column.key,
        header: column.header,
        basis: column.basis,
      })),
    rows: (row.paymentRows ?? [])
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((paymentRow) => ({
        id: paymentRow.id,
        position: paymentRow.position,
        concept: paymentRow.concept,
        total: moneyToWire(paymentRow.total),
        cells: (paymentRow.cells ?? [])
          .slice()
          .sort((a, b) => (a.column?.key ?? '').localeCompare(b.column?.key ?? ''))
          .map((cell) => ({
            id: cell.id,
            // `column.key` is the stable PRESENTATION key (task 6.10, P9
            // fix) — `columnId` is the real FK, not exposed to the DTO.
            columnKey: cell.column?.key ?? '',
            percent: cell.percent == null ? null : decimalToNumber(cell.percent),
            amount: moneyToWire(cell.amount),
          })),
      })),
  };
}
