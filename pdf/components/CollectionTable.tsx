import React from 'react';
import type { CollectionItem } from '@/pdf/schemas/collection';
import { formatCOP } from '@/pdf/utils/format';
import { CornerDownRight } from '@/pdf/components/icons';
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
} from '@/pdf/ui/Table';

type Props = { items: CollectionItem[] };

function resolveVal(item: CollectionItem): number {
  if (item.subItems?.length) {
    return item.subItems.reduce((acc, s) => acc + (s.val ?? 0), 0);
  }
  return item.val ?? 0;
}

function resolvePayment(item: CollectionItem): number {
  if (item.subItems?.length) {
    return item.subItems.reduce((acc, s) => acc + (s.payment ?? 0), 0);
  }
  return item.payment ?? 0;
}

export function CollectionTable({ items }: Props) {
  const totalVal = items.reduce((acc, item) => acc + resolveVal(item), 0);
  const totalPayment = items.reduce(
    (acc, item) => acc + resolvePayment(item),
    0,
  );

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-b border-slate-200 bg-slate-50">
          <TableHead>Descripción del Servicio</TableHead>
          <TableHead className="w-32 text-right">Valor Total</TableHead>
          <TableHead className="w-16 text-center">Cant.</TableHead>
          <TableHead className="w-32 text-right">Anticipo</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {items.map((item, i) => {
          const itemVal = resolveVal(item);
          const itemPayment = resolvePayment(item);

          return (
            <React.Fragment key={i}>
              <TableRow className="border-b border-slate-100">
                <TableCell className="font-medium text-slate-700">
                  {item.desc}
                </TableCell>
                <TableCell className="text-right font-semibold text-slate-900">
                  {formatCOP(itemVal)}
                </TableCell>
                <TableCell className="text-center text-slate-500">
                  {item.cant ?? '—'}
                </TableCell>
                <TableCell className="text-right font-bold text-blue-600">
                  {formatCOP(itemPayment)}
                </TableCell>
              </TableRow>

              {item.subItems?.map((sub, j) => (
                <TableRow
                  key={`${i}-sub-${j}`}
                  className="bg-slate-50/30 text-xs text-slate-500"
                >
                  <TableCell className="flex items-center gap-2 py-2! pl-10">
                    <CornerDownRight
                      size={12}
                      className="shrink-0 text-slate-300"
                    />
                    {sub.desc}
                  </TableCell>
                  <TableCell className="py-2! text-right">
                    {formatCOP(sub.val ?? 0)}
                  </TableCell>
                  <TableCell className="py-2! text-center">
                    {sub.cant ?? '—'}
                  </TableCell>
                  <TableCell className="py-2! text-right">
                    {formatCOP(sub.payment ?? 0)}
                  </TableCell>
                </TableRow>
              ))}
            </React.Fragment>
          );
        })}
      </TableBody>

      <TableFooter>
        <TableRow className="border-t-2 border-slate-200 bg-slate-50/80">
          <TableCell className="text-right text-[10px] font-bold tracking-widest text-slate-400 uppercase">
            Totales
          </TableCell>
          <TableCell className="text-right font-bold text-slate-900">
            {formatCOP(totalVal)}
          </TableCell>
          <TableCell />
          <TableCell className="text-right font-bold text-blue-600">
            {formatCOP(totalPayment)}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
