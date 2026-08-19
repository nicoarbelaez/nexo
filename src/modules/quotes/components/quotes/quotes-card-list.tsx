'use client';

import Link from 'next/link';
import { ChevronRightIcon } from 'lucide-react';

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from '@/components/ui/item';
import type { DocumentListDto } from '@/modules/documents/mappers/document-list/document-list-mapper';
import { QuoteStatusBadge } from '@/modules/quotes/components/quote-detail/quote-status-badge';
import { formatMoney } from '@/shared/money/format-money';
import { moneyFromWire } from '@/shared/money/money-serialization';
import { formatQuoteNumber } from '@/modules/quotes/components/quotes/format/format-quote-number';
import { formatListDate } from '@/shared/table/entity-data-grid/query/format-list-date';

type QuotesCardListProps = {
  quotes: DocumentListDto[];
};

export function QuotesCardList({ quotes }: QuotesCardListProps) {
  return (
    <ul className="grid list-none grid-cols-1 gap-3">
      {quotes.map((quote) => (
        <li key={quote.id}>
          <Item
            variant="outline"
            className="min-h-20 bg-card hover:bg-muted/40"
            render={<Link href={`/quotes/${quote.id}`} />}
          >
            <ItemContent>
              <ItemTitle className="text-base">
                <span className="font-mono text-sm tabular-nums text-muted-foreground">
                  {formatQuoteNumber(quote.number)}
                </span>{' '}
                {quote.title}
              </ItemTitle>
              <ItemDescription>
                {quote.clientDisplayName ?? 'Sin cliente'}
                {' · '}
                {formatListDate(quote.issueDate)}
                {' · '}
                <span className="font-mono tabular-nums">
                  {formatMoney(moneyFromWire(quote.total).toNumber())}
                </span>
              </ItemDescription>
            </ItemContent>
            <ItemActions className="gap-2">
              <QuoteStatusBadge status={quote.effectiveStatus} />
              <ChevronRightIcon
                className="size-4 text-muted-foreground"
                aria-hidden
              />
            </ItemActions>
          </Item>
        </li>
      ))}
    </ul>
  );
}
