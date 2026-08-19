'use client';

import { QuoteDetailItemsMobile } from '@/modules/quotes/components/quote-detail/quote-detail-items/quote-detail-items-mobile';
import { QuoteDetailItemsTable } from '@/modules/quotes/components/quote-detail/quote-detail-items/quote-detail-items-table';
import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';

type QuoteDetailItemsProps = {
  quote: DocumentDto;
};

export function QuoteDetailItems({ quote }: QuoteDetailItemsProps) {
  return (
    <section className="space-y-3" aria-labelledby="quote-items-heading">
      <h2
        id="quote-items-heading"
        className="font-sans text-lg font-semibold tracking-tight"
      >
        Ítems
      </h2>
      <QuoteDetailItemsMobile quote={quote} />
      <QuoteDetailItemsTable quote={quote} />
    </section>
  );
}
