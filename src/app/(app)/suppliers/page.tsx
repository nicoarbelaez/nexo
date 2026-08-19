import { Suspense } from 'react';
import { HydrationBoundary } from '@tanstack/react-query';

import { SuppliersListView } from '@/modules/suppliers/components/suppliers/suppliers-list-view';
import { dehydrateSuppliersList } from '@/modules/suppliers/lib/dehydrate-suppliers-list';
import { EntityListHeading } from '@/shared/lists/entity/entity-list-heading';
import { appNav } from '@/shared/navigation/app-nav';
import { EntityDataGridFallback } from '@/shared/table/entity-data-grid/render/entity-data-grid-fallback';

type SuppliersPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SuppliersPage({ searchParams }: SuppliersPageProps) {
  const item = appNav.findByHref('/suppliers');
  const dehydratedState = await dehydrateSuppliersList(searchParams);

  return (
    <>
      <EntityListHeading
        title={item?.title ?? 'Proveedores'}
        description={item && 'description' in item ? item.description : undefined}
      />
      <HydrationBoundary state={dehydratedState}>
        <Suspense
          fallback={
            <EntityDataGridFallback
              tabLabels={['Todos']}
              createLabel="Nuevo proveedor"
            />
          }
        >
          <SuppliersListView />
        </Suspense>
      </HydrationBoundary>
    </>
  );
}
