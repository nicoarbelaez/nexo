'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { PlusIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { ClientFormSheet } from '@/modules/clients/components/client-form/client-form-sheet';
import { clientsColumns } from '@/modules/clients/components/clients/clients-columns';
import { ClientsEmptyState } from '@/modules/clients/components/clients/clients-empty-state';
import { ClientsGrid } from '@/modules/clients/components/clients/clients-grid';
import { clientsQueryKeys, fetchClients } from '@/modules/clients/lib/clients-api';
import type { ClientsListTab } from '@/modules/clients/lib/client-ui-helpers';
import { toClientsListApiQuery } from '@/modules/clients/lib/client-ui-helpers';
import { useClientsListDeepLink } from '@/modules/clients/lib/list-deeplink';
import { EntityDataGrid } from '@/shared/table/entity-data-grid/render/entity-data-grid';
import { EntityDataGridFilters } from '@/shared/table/entity-data-grid/render/entity-data-grid-filters';
import { EntityDataGridTabs } from '@/shared/table/entity-data-grid/render/entity-data-grid-tabs';
import { createListFilterFields } from '@/shared/table/entity-data-grid/list-filter/list-filter-fields';
import { useEntityListPage } from '@/shared/table/entity-data-grid/server-state/use-entity-list-page';

const DEFAULT_TAB = 'active' satisfies ClientsListTab;

const CLIENT_FILTER_FIELDS = createListFilterFields({
  searchPlaceholder: 'Nombre, NIT, correo...',
  statusOptions: [
    { value: 'prospect', label: 'Prospecto' },
    { value: 'active', label: 'Activo' },
    { value: 'archived', label: 'Archivado' },
  ],
});

const CLIENT_TAB_VALUES = ['active', 'archived', 'all'] as const satisfies readonly ClientsListTab[];

const CLIENT_TAB_LABELS: Record<ClientsListTab, string> = {
  active: 'Activos',
  archived: 'Archivados',
  all: 'Todos',
};

export function ClientsListView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [{ tab, ...listQuery }, setDeepLink] = useClientsListDeepLink();
  const createOpen = searchParams.get('new') === '1';

  const {
    query,
    items: clients,
    total,
    chipQuery,
    tabOptions,
    table,
    isZeroState,
    onTabChange,
    onFilterQueryChange,
  } = useEntityListPage({
    tab,
    listQuery,
    defaultTab: DEFAULT_TAB,
    setDeepLink,
    toApiQuery: toClientsListApiQuery,
    queryKey: clientsQueryKeys.list,
    fetchList: fetchClients,
    columns: clientsColumns,
    getRowId: (row) => row.id,
    tabs: CLIENT_TAB_VALUES,
    tabLabel: (value) => CLIENT_TAB_LABELS[value],
  });

  function setCreateOpen(open: boolean) {
    const params = new URLSearchParams(searchParams.toString());
    if (open) params.set('new', '1');
    else params.delete('new');
    const qs = params.toString();
    // Keep inset scroll position when toggling the create sheet deeplink.
    router.replace(qs ? `/clients?${qs}` : '/clients', { scroll: false });
  }

  const createAction = (
    <Button
      type="button"
      className="w-full sm:w-auto"
      onClick={() => setCreateOpen(true)}
    >
      <PlusIcon className="size-4" aria-hidden />
      Nuevo cliente
    </Button>
  );

  return (
    <>
      {query.isError ? (
        <p className="text-destructive text-sm" role="alert">
          {query.error instanceof Error
            ? query.error.message
            : 'No se pudieron cargar los clientes'}
        </p>
      ) : null}

      {isZeroState ? (
        <ClientsEmptyState
          filtered={false}
          onCreate={() => setCreateOpen(true)}
        />
      ) : (
        <EntityDataGrid
          table={table}
          recordCount={total}
          isLoading={query.isPending && !query.isPlaceholderData}
          mobileView={<ClientsGrid clients={clients} />}
          emptyMessage="No hay clientes que coincidan."
          createAction={createAction}
          tabs={
            <EntityDataGridTabs
              value={tab}
              tabs={tabOptions}
              onChange={onTabChange}
            />
          }
          toolbar={
            <EntityDataGridFilters
              fields={CLIENT_FILTER_FIELDS}
              query={chipQuery}
              onQueryChange={onFilterQueryChange}
            />
          }
        />
      )}

      <ClientFormSheet
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        onCreated={(client) => router.push(`/clients/${client.id}`)}
      />
    </>
  );
}
