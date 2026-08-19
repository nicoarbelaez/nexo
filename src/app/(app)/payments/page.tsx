import { Suspense } from 'react';
import { HydrationBoundary } from '@tanstack/react-query';

import { PaymentsListView } from '@/modules/payments/components/payments/payments-list-view';
import { dehydratePaymentsList } from '@/modules/payments/lib/dehydrate-payments-list';
import { EntityListHeading } from '@/shared/lists/entity/entity-list-heading';
import { appNav } from '@/shared/navigation/app-nav';
import { EntityDataGridFallback } from '@/shared/table/entity-data-grid/render/entity-data-grid-fallback';

type PaymentsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function PaymentsPage({ searchParams }: PaymentsPageProps) {
  const item = appNav.findByHref('/payments');
  const dehydratedState = await dehydratePaymentsList(searchParams);

  return (
    <>
      <EntityListHeading
        title={item?.title ?? 'Pagos'}
        description={item && 'description' in item ? item.description : undefined}
      />
      <HydrationBoundary state={dehydratedState}>
        <Suspense
          fallback={
            <EntityDataGridFallback tabLabels={['Todos']} createLabel="Nuevo pago" />
          }
        >
          <PaymentsListView />
        </Suspense>
      </HydrationBoundary>
    </>
  );
}
