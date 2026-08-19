'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { HashIcon, PhoneIcon, SearchIcon } from 'lucide-react';
import { PlusIcon } from 'lucide-react';

import type { FilterFieldConfig, FilterOperator } from '@/components/reui/filters';
import { Button } from '@/components/ui/button';
import { SupplierFormSheet } from '@/modules/suppliers/components/supplier-form/supplier-form-sheet';
import { suppliersColumns } from '@/modules/suppliers/components/suppliers/suppliers-columns';
import { SuppliersEmptyState } from '@/modules/suppliers/components/suppliers/suppliers-empty-state';
import { SuppliersGrid } from '@/modules/suppliers/components/suppliers/suppliers-grid';
import { fetchSuppliers, suppliersQueryKeys } from '@/modules/suppliers/lib/suppliers-api';
import { useSuppliersListDeepLink } from '@/modules/suppliers/lib/list-deeplink';
import type { SupplierDto } from '@/modules/suppliers/mappers/supplier-mapper';
import { EntityDataGrid } from '@/shared/table/entity-data-grid/render/entity-data-grid';
import { EntityDataGridFilters } from '@/shared/table/entity-data-grid/render/entity-data-grid-filters';
import { useEntityListPage } from '@/shared/table/entity-data-grid/server-state/use-entity-list-page';

const TEXT_FILTER_OPERATOR_OPTIONS: FilterOperator[] = [
  { value: 'contains', label: 'contiene' },
  { value: 'notContains', label: 'no contiene' },
];

/** No status tabs for suppliers (design: supplier field list has no status). */
const SUPPLIER_FILTER_FIELDS: FilterFieldConfig[] = [
  {
    key: 'search',
    label: 'Búsqueda',
    icon: <SearchIcon className="size-3.5" aria-hidden />,
    type: 'text',
    placeholder: 'Nombre, NIT, correo...',
    defaultOperator: 'contains',
    operators: TEXT_FILTER_OPERATOR_OPTIONS,
    className: 'min-w-0 w-full sm:w-52',
  },
  {
    key: 'phone',
    label: 'Teléfono',
    icon: <PhoneIcon className="size-3.5" aria-hidden />,
    type: 'text',
    placeholder: '300 1234567',
    defaultOperator: 'contains',
    operators: TEXT_FILTER_OPERATOR_OPTIONS,
    className: 'min-w-0 w-full sm:w-40',
  },
  {
    key: 'taxId',
    label: 'NIT',
    icon: <HashIcon className="size-3.5" aria-hidden />,
    type: 'text',
    placeholder: '900123456',
    defaultOperator: 'contains',
    operators: TEXT_FILTER_OPERATOR_OPTIONS,
    className: 'min-w-0 w-full sm:w-40',
  },
];

type SuppliersListTab = 'all';

export function SuppliersListView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [listQuery, setDeepLink] = useSuppliersListDeepLink();
  const createOpen = searchParams.get('new') === '1';

  const {
    query,
    items: suppliers,
    total,
    chipQuery,
    table,
    isZeroState,
    onFilterQueryChange,
  } = useEntityListPage<
    SupplierDto,
    SuppliersListTab,
    (typeof listQuery)['sort'],
    typeof listQuery
  >({
    tab: 'all',
    listQuery,
    defaultTab: 'all',
    setDeepLink: (patch) => setDeepLink(patch),
    toApiQuery: (_tab, query) => query,
    queryKey: suppliersQueryKeys.list,
    fetchList: fetchSuppliers,
    columns: suppliersColumns,
    getRowId: (row) => row.id,
    tabs: ['all'],
    tabLabel: () => 'Todos',
  });

  function setCreateOpen(open: boolean) {
    const params = new URLSearchParams(searchParams.toString());
    if (open) params.set('new', '1');
    else params.delete('new');
    const qs = params.toString();
    router.replace(qs ? `/suppliers?${qs}` : '/suppliers', { scroll: false });
  }

  const createAction = (
    <Button
      type="button"
      className="w-full sm:w-auto"
      onClick={() => setCreateOpen(true)}
    >
      <PlusIcon className="size-4" aria-hidden />
      Nuevo proveedor
    </Button>
  );

  return (
    <>
      {query.isError ? (
        <p className="text-destructive text-sm" role="alert">
          {query.error instanceof Error
            ? query.error.message
            : 'No se pudieron cargar los proveedores'}
        </p>
      ) : null}

      {isZeroState ? (
        <SuppliersEmptyState filtered={false} onCreate={() => setCreateOpen(true)} />
      ) : (
        <EntityDataGrid
          table={table}
          recordCount={total}
          isLoading={query.isPending && !query.isPlaceholderData}
          mobileView={<SuppliersGrid suppliers={suppliers} />}
          emptyMessage="No hay proveedores que coincidan."
          createAction={createAction}
          toolbar={
            <EntityDataGridFilters
              fields={SUPPLIER_FILTER_FIELDS}
              query={chipQuery}
              onQueryChange={onFilterQueryChange}
            />
          }
        />
      )}

      <SupplierFormSheet
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        onCreated={(supplier) => router.push(`/suppliers/${supplier.id}`)}
      />
    </>
  );
}
