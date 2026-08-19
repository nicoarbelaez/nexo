import { Suspense } from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import { QuoteDetailView } from '@/modules/quotes/components/quote-detail/quote-detail-view';
import { PageContent } from '@/shared/page/page-content/page-content';

type QuoteDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function QuoteDetailPage({
  params,
}: QuoteDetailPageProps) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <PageContent variant="centered" padded={false} className="gap-4">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </PageContent>
      }
    >
      <QuoteDetailView quoteId={id} />
    </Suspense>
  );
}
