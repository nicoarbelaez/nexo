'use client';

import { CornerDownRightIcon } from 'lucide-react';

import { Badge } from '@/components/reui/badge';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type {
  DocumentDto,
  DocumentItemDto,
} from '@/modules/documents/mappers/document-mapper';
import { formatMoney } from '@/shared/money/format-money';
import { moneyFromWire } from '@/shared/money/money-serialization';

type QuoteDetailItemsTableProps = {
  quote: DocumentDto;
};

function TotalsRow({
  label,
  amount,
  emphasize,
}: {
  label: string;
  amount: number;
  emphasize?: boolean;
}) {
  return (
    <TableRow className="border-0 hover:bg-transparent">
      <TableCell colSpan={3} className="border-0" />
      <TableCell
        className={cn(
          'border-b border-border text-right',
          emphasize ? 'font-medium' : 'text-muted-foreground',
        )}
      >
        {label}
      </TableCell>
      <TableCell
        className={cn(
          'border-b border-border text-right font-mono tabular-nums',
          emphasize && 'font-semibold',
        )}
      >
        {formatMoney(amount)}
      </TableCell>
    </TableRow>
  );
}

function ItemRows({ items }: { items: DocumentItemDto[] }) {
  const childrenByParent = new Map<string, DocumentItemDto[]>();
  for (const item of items) {
    if (!item.parentItemId) continue;
    const list = childrenByParent.get(item.parentItemId) ?? [];
    list.push(item);
    childrenByParent.set(item.parentItemId, list);
  }

  const roots = items
    .filter((item) => !item.parentItemId)
    .slice()
    .sort((a, b) => a.position - b.position);

  const ordered: Array<{ item: DocumentItemDto; depth: 0 | 1 }> = [];
  for (const root of roots) {
    ordered.push({ item: root, depth: 0 });
    const children = (childrenByParent.get(root.id) ?? [])
      .slice()
      .sort((a, b) => a.position - b.position);
    for (const child of children) {
      ordered.push({ item: child, depth: 1 });
      const grand = (childrenByParent.get(child.id) ?? [])
        .slice()
        .sort((a, b) => a.position - b.position);
      for (const leaf of grand) {
        ordered.push({ item: leaf, depth: 1 });
      }
    }
  }

  return ordered.map(({ item, depth }) => {
    const children = childrenByParent.get(item.id) ?? [];
    const hasChildren = children.length > 0;
    const displayTotal = hasChildren
      ? children.reduce((sum, child) => {
          const grand = childrenByParent.get(child.id) ?? [];
          if (grand.length > 0) {
            return (
              sum +
              grand.reduce(
                (s, leaf) => s + moneyFromWire(leaf.lineTotal).toNumber(),
                0,
              )
            );
          }
          return sum + moneyFromWire(child.lineTotal).toNumber();
        }, 0)
      : moneyFromWire(item.lineTotal).toNumber();
    return (
      <TableRow key={item.id}>
        <TableCell>
          <div
            className={cn(
              'flex min-w-0 items-start gap-1',
              depth === 1 && 'pl-4 text-muted-foreground',
            )}
          >
            {depth === 1 ? (
              <CornerDownRightIcon
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden
              />
            ) : null}
            <div className="flex min-w-0 flex-col">
              <span className="text-sm font-medium whitespace-normal">
                {item.name}
              </span>
              {item.description ? (
                <span className="text-xs text-muted-foreground whitespace-normal">
                  {item.description}
                </span>
              ) : null}
            </div>
          </div>
        </TableCell>
        <TableCell className="font-mono text-sm tabular-nums">
          {hasChildren ? '—' : item.quantity}
        </TableCell>
        <TableCell className="font-mono text-sm tabular-nums">
          {hasChildren ? '—' : formatMoney(moneyFromWire(item.unitPrice).toNumber())}
        </TableCell>
        <TableCell>
          {hasChildren ? (
            '—'
          ) : (
            <Badge variant="secondary" size="sm">
              {item.taxRate}%
            </Badge>
          )}
        </TableCell>
        <TableCell className="text-right font-mono text-sm tabular-nums">
          {formatMoney(displayTotal)}
        </TableCell>
      </TableRow>
    );
  });
}

export function QuoteDetailItemsTable({ quote }: QuoteDetailItemsTableProps) {
  return (
    <div className="hidden md:block">
      <Card className="p-0">
        <Table className="w-full max-w-2xl">
          <TableHeader>
            <TableRow className="border-b border-border bg-muted/40 hover:bg-muted/40">
              <TableHead className="text-muted-foreground">Concepto</TableHead>
              <TableHead className="text-muted-foreground">Cant.</TableHead>
              <TableHead className="text-muted-foreground">Precio</TableHead>
              <TableHead className="text-muted-foreground">IVA</TableHead>
              <TableHead className="text-right text-muted-foreground">
                Total
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b [&_tr]:border-border">
            <ItemRows items={quote.items} />
          </TableBody>
          <TableFooter className="border-0 bg-transparent font-normal [&>tr]:border-0">
            <TotalsRow label="Subtotal" amount={moneyFromWire(quote.subtotal).toNumber()} />
            <TotalsRow label="IVA" amount={moneyFromWire(quote.taxTotal).toNumber()} />
            {moneyFromWire(quote.discountTotal).toNumber() > 0 ? (
              <TotalsRow
                label="Descuento"
                amount={moneyFromWire(quote.discountTotal).toNumber()}
              />
            ) : null}
            <TotalsRow label="Total" amount={moneyFromWire(quote.total).toNumber()} emphasize />
          </TableFooter>
        </Table>
      </Card>
    </div>
  );
}
