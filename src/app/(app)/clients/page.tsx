import { Suspense } from 'react';
import { HydrationBoundary } from '@tanstack/react-query';

import { ClientsListView } from '@/modules/clients/components/clients/clients-list-view';
import { dehydrateClientsList } from '@/modules/clients/lib/dehydrate-clients-list';
import { EntityListHeading } from '@/shared/lists/entity/entity-list-heading';
import { appNav } from '@/shared/navigation/app-nav';
import { EntityDataGridFallback } from '@/shared/table/entity-data-grid/render/entity-data-grid-fallback';

type ClientsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ClientsPage({ searchParams }: ClientsPageProps) {
  const item = appNav.findByHref('/clients');
  const dehydratedState = await dehydrateClientsList(searchParams);

  return (
    <>
      <EntityListHeading
        title={item?.title ?? 'Clientes'}
        description={item && 'description' in item ? item.description : undefined}
      />
      <HydrationBoundary state={dehydratedState}>
        <Suspense
          fallback={
            <EntityDataGridFallback
              tabLabels={['Activos', 'Archivados', 'Todos']}
              createLabel="Nuevo cliente"
            />
          }
        >
          <ClientsListView />
        </Suspense>
      </HydrationBoundary>
    </>
  );
}
