'use client';

import { useQuery } from '@tanstack/react-query';

import { Skeleton } from '@/components/ui/skeleton';
import { QuoteDetailActions } from '@/modules/quotes/components/quote-detail/quote-detail-actions';
import { QuoteDetailItems } from '@/modules/quotes/components/quote-detail/quote-detail-items/quote-detail-items';
import { QuoteDetailPaymentPlan } from '@/modules/quotes/components/quote-detail/quote-detail-payment-plan/quote-detail-payment-plan';
import { QuoteDetailSections } from '@/modules/quotes/components/quote-detail/quote-detail-sections';
import { QuoteDetailSummary } from '@/modules/quotes/components/quote-detail/quote-detail-summary';
import {
  fetchQuote,
  quotesQueryKeys,
} from '@/modules/quotes/lib/quotes-api';
import { useEntityBreadcrumb } from '@/shared/navigation/breadcrumb/use-entity-breadcrumb';
import { addMoney } from '@/shared/money/money-decimal';
import { moneyFromWire } from '@/shared/money/money-serialization';
import { PageContent } from '@/shared/page/page-content/page-content';

type QuoteDetailViewProps = {
  quoteId: string;
};

export function QuoteDetailView({ quoteId }: QuoteDetailViewProps) {
  const query = useQuery({
    queryKey: quotesQueryKeys.detail(quoteId),
    queryFn: () => fetchQuote(quoteId),
  });

  useEntityBreadcrumb(
    query.data ? `/quotes/${quoteId}` : null,
    query.data?.title ?? null,
  );

  if (query.isLoading) {
    return (
      <PageContent variant="centered" padded={false} className="gap-4">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </PageContent>
    );
  }

  if (query.isError || !query.data) {
    return (
      <PageContent variant="centered" padded={false}>
        <p className="text-sm text-destructive" role="alert">
          {query.error instanceof Error
            ? query.error.message
            : 'Cotización no encontrada'}
        </p>
      </PageContent>
    );
  }

  const quote = query.data;

  return (
    <PageContent variant="centered" padded={false} className="gap-8">
      <QuoteDetailSummary quote={quote} />
      <QuoteDetailActions quote={quote} />
      <QuoteDetailItems quote={quote} />
      <QuoteDetailSections sections={quote.sections} />
      <QuoteDetailPaymentPlan
        paymentPlan={quote.paymentPlan}
        breakdownReferenceTotal={addMoney(
          moneyFromWire(quote.subtotal),
          moneyFromWire(quote.taxTotal),
        ).toNumber()}
      />
      {/*
        Event timeline (`QuoteDetailEvents`) removed: it read
        `DocumentDto['events']`, which no longer exists — `DocumentEvent`
        was replaced by the write-only `domain_event` table (WU-6a). There
        is no read API for `domain_event` yet; re-adding a history view
        needs that read path built first, out of WU-6b's scope.
      */}
    </PageContent>
  );
}
