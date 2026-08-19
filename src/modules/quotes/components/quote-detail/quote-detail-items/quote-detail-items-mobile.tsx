'use client';

import { Badge } from '@/components/reui/badge';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from '@/components/ui/item';
import { cn } from '@/lib/utils';
import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';
import { formatMoney } from '@/shared/money/format-money';
import { moneyFromWire } from '@/shared/money/money-serialization';

type QuoteDetailItemsMobileProps = {
  quote: DocumentDto;
};

function TotalsLine({
  label,
  amount,
  emphasize,
}: {
  label: string;
  amount: number;
  emphasize?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border py-2">
      <span
        className={cn(
          'text-sm',
          emphasize ? 'font-medium' : 'text-muted-foreground',
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          'font-mono text-sm tabular-nums',
          emphasize && 'font-semibold',
        )}
      >
        {formatMoney(amount)}
      </span>
    </div>
  );
}

export function QuoteDetailItemsMobile({ quote }: QuoteDetailItemsMobileProps) {
  return (
    <div className="space-y-3 md:hidden">
      <ItemGroup className="gap-2.5">
        {quote.items.map((item) => (
          <Item
            key={item.id}
            variant="outline"
            size="sm"
            className="flex-nowrap items-start bg-card"
          >
            <ItemContent className="min-w-0 flex-1">
              <ItemTitle className="whitespace-normal text-base">
                {item.name}
              </ItemTitle>
              <ItemDescription className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-mono tabular-nums">
                  Cant. {item.quantity}
                </span>
                <span aria-hidden>·</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(moneyFromWire(item.unitPrice).toNumber())}
                </span>
                <span aria-hidden>·</span>
                <Badge variant="secondary" size="sm">
                  IVA {item.taxRate}%
                </Badge>
              </ItemDescription>
              {item.description ? (
                <ItemDescription className="whitespace-normal">
                  {item.description}
                </ItemDescription>
              ) : null}
            </ItemContent>
            <ItemActions className="shrink-0 self-center">
              <span className="font-mono text-sm font-semibold tabular-nums">
                {formatMoney(moneyFromWire(item.lineTotal).toNumber())}
              </span>
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>

      <div className="w-full sm:ml-auto sm:max-w-xs">
        <TotalsLine label="Subtotal" amount={moneyFromWire(quote.subtotal).toNumber()} />
        <TotalsLine label="IVA" amount={moneyFromWire(quote.taxTotal).toNumber()} />
        {moneyFromWire(quote.discountTotal).toNumber() > 0 ? (
          <TotalsLine
            label="Descuento"
            amount={moneyFromWire(quote.discountTotal).toNumber()}
          />
        ) : null}
        <TotalsLine label="Total" amount={moneyFromWire(quote.total).toNumber()} emphasize />
      </div>
    </div>
  );
}
