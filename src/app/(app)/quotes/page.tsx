import { Suspense } from 'react';
import { HydrationBoundary } from '@tanstack/react-query';

import { QuotesListView } from '@/modules/quotes/components/quotes/quotes-list-view';
import { dehydrateQuotesList } from '@/modules/quotes/lib/dehydrate-quotes-list';
import { EntityListHeading } from '@/shared/lists/entity/entity-list-heading';
import { appNav } from '@/shared/navigation/app-nav';
import { EntityDataGridFallback } from '@/shared/table/entity-data-grid/render/entity-data-grid-fallback';

type QuotesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function QuotesPage({ searchParams }: QuotesPageProps) {
  const item = appNav.findByHref('/quotes');
  const dehydratedState = await dehydrateQuotesList(searchParams);

  return (
    <>
      <EntityListHeading
        title={item?.title ?? 'Cotizaciones'}
        description={item && 'description' in item ? item.description : undefined}
      />
      <HydrationBoundary state={dehydratedState}>
        <Suspense
          fallback={
            <EntityDataGridFallback
              tabLabels={['Todas']}
              createLabel="Nueva cotización"
            />
          }
        >
          <QuotesListView />
        </Suspense>
      </HydrationBoundary>
    </>
  );
}
