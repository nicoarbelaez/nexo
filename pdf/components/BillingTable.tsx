import React from 'react';
import type { BillingItem } from '@/pdf/schemas/quote';
import { formatCOP } from '@/pdf/utils/format';
import type { TableSize } from '@/pdf/ui/Table';
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableSubRow,
  TableSubCell,
  TableSubCellPrimary,
  TableFooterLabel,
} from '@/pdf/ui/Table';

type Props = {
  items: BillingItem[];
  size?: TableSize;
};

function resolveTotal(item: BillingItem): number {
  if (item.subItems?.length) {
    return item.subItems.reduce((acc, s) => acc + s.total, 0);
  }
  if (item.unitPrice != null && item.cant != null) {
    return item.unitPrice * item.cant;
  }
  return item.unitPrice ?? 0;
}

export function BillingTable({ items, size = 'sm' }: Props) {
  const grandTotal = items.reduce((acc, item) => acc + resolveTotal(item), 0);

  return (
    <Table size={size}>
      <TableHeader>
        <TableRow>
          <TableHead className="text-start">Concepto</TableHead>
          <TableHead className="w-16 text-center">Cant.</TableHead>
          <TableHead className="w-32">V. Unitario</TableHead>
          <TableHead className="w-32">Total</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {items.map((item, i) => {
          const itemTotal = resolveTotal(item);

          return (
            <React.Fragment key={i}>
              <TableRow>
                <TableCell className="text-start">{item.concept}</TableCell>
                <TableCell className="text-center text-slate-500">
                  {item.cant ? 'x' + item.cant : '-'}
                </TableCell>
                <TableCell>
                  {item.unitPrice != null ? formatCOP(item.unitPrice) : '-'}
                </TableCell>
                <TableCell className="font-semibold text-slate-900">
                  {formatCOP(itemTotal)}
                </TableCell>
              </TableRow>

              {item.subItems?.map((sub, j) => (
                <TableSubRow key={`${i}-sub-${j}`}>
                  <TableSubCellPrimary>{sub.concept}</TableSubCellPrimary>
                  <TableSubCell className="text-center">
                    {sub.cant ? 'x' + sub.cant : '-'}
                  </TableSubCell>
                  <TableSubCell>
                    {sub.unitPrice != null ? formatCOP(sub.unitPrice) : '-'}
                  </TableSubCell>
                  <TableSubCell>{formatCOP(sub.total)}</TableSubCell>
                </TableSubRow>
              ))}
            </React.Fragment>
          );
        })}
      </TableBody>

      <TableFooter>
        <TableRow>
          <TableFooterLabel colSpan={3}>Total</TableFooterLabel>
          <TableCell className="font-bold text-blue-600">
            {formatCOP(grandTotal)}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
