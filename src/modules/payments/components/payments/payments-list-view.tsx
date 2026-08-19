'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { CalendarIcon, PlusIcon, SearchIcon } from 'lucide-react';

import type { FilterFieldConfig, FilterOperator } from '@/components/reui/filters';
import { Button } from '@/components/ui/button';
import { PaymentFormSheet } from '@/modules/payments/components/payment-form/payment-form-sheet';
import { paymentsColumns } from '@/modules/payments/components/payments/payments-columns';
import { PaymentsEmptyState } from '@/modules/payments/components/payments/payments-empty-state';
import { PaymentsGrid } from '@/modules/payments/components/payments/payments-grid';
import { usePaymentsListDeepLink } from '@/modules/payments/lib/list-deeplink';
import { fetchPayments, paymentsQueryKeys } from '@/modules/payments/lib/payments-api';
import type { PaymentDto } from '@/modules/payments/mappers/payment-mapper';
import { ListDateRangeField } from '@/shared/table/entity-data-grid/list-date-range/list-date-range-field';
import { EntityDataGrid } from '@/shared/table/entity-data-grid/render/entity-data-grid';
import { EntityDataGridFilters } from '@/shared/table/entity-data-grid/render/entity-data-grid-filters';
import { useEntityListPage } from '@/shared/table/entity-data-grid/server-state/use-entity-list-page';

const TEXT_FILTER_OPERATOR_OPTIONS: FilterOperator[] = [
  { value: 'contains', label: 'contiene' },
];

const PAYMENT_FILTER_FIELDS: FilterFieldConfig[] = [
  {
    key: 'search',
    label: 'Búsqueda',
    icon: <SearchIcon className="size-3.5" aria-hidden />,
    type: 'text',
    placeholder: 'Referencia, notas...',
    defaultOperator: 'contains',
    operators: TEXT_FILTER_OPERATOR_OPTIONS,
    className: 'min-w-0 w-full sm:w-52',
  },
  {
    key: 'createdAt',
    label: 'Fecha de pago',
    icon: <CalendarIcon className="size-3.5" aria-hidden />,
    type: 'custom',
    defaultOperator: 'between',
    operators: [{ value: 'between', label: 'entre' }],
    customRenderer: ({ values, onChange }) => (
      <ListDateRangeField values={values} onChange={onChange} />
    ),
  },
];

type PaymentsListTab = 'all';

export function PaymentsListView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [listQuery, setDeepLink] = usePaymentsListDeepLink();
  const createOpen = searchParams.get('new') === '1';

  const {
    query,
    items: payments,
    total,
    chipQuery,
    table,
    isZeroState,
    onFilterQueryChange,
  } = useEntityListPage<
    PaymentDto,
    PaymentsListTab,
    (typeof listQuery)['sort'],
    typeof listQuery
  >({
    tab: 'all',
    listQuery,
    defaultTab: 'all',
    setDeepLink: (patch) => setDeepLink(patch),
    toApiQuery: (_tab, query) => query,
    queryKey: paymentsQueryKeys.list,
    fetchList: fetchPayments,
    columns: paymentsColumns,
    getRowId: (row) => row.id,
    tabs: ['all'],
    tabLabel: () => 'Todos',
  });

  function setCreateOpen(open: boolean) {
    const params = new URLSearchParams(searchParams.toString());
    if (open) params.set('new', '1');
    else params.delete('new');
    const qs = params.toString();
    router.replace(qs ? `/payments?${qs}` : '/payments', { scroll: false });
  }

  const createAction = (
    <Button type="button" className="w-full sm:w-auto" onClick={() => setCreateOpen(true)}>
      <PlusIcon className="size-4" aria-hidden />
      Nuevo pago
    </Button>
  );

  return (
    <>
      {query.isError ? (
        <p className="text-destructive text-sm" role="alert">
          {query.error instanceof Error ? query.error.message : 'No se pudieron cargar los pagos'}
        </p>
      ) : null}

      {isZeroState ? (
        <PaymentsEmptyState filtered={false} onCreate={() => setCreateOpen(true)} />
      ) : (
        <EntityDataGrid
          table={table}
          recordCount={total}
          isLoading={query.isPending && !query.isPlaceholderData}
          mobileView={<PaymentsGrid payments={payments} />}
          emptyMessage="No hay pagos que coincidan."
          createAction={createAction}
          toolbar={
            <EntityDataGridFilters
              fields={PAYMENT_FILTER_FIELDS}
              query={chipQuery}
              onQueryChange={onFilterQueryChange}
            />
          }
        />
      )}

      <PaymentFormSheet open={createOpen} onOpenChange={setCreateOpen} />
    </>
  );
}
