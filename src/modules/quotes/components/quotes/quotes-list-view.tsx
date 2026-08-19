'use client';

import Link from 'next/link';
import { PlusIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { QuotesCardList } from '@/modules/quotes/components/quotes/quotes-card-list';
import { quotesColumns } from '@/modules/quotes/components/quotes/quotes-columns';
import { QuotesEmptyState } from '@/modules/quotes/components/quotes/quotes-empty-state';
import {
  DOCUMENT_STATUS_LABELS,
  DOCUMENT_STATUS_OPTIONS,
} from '@/modules/documents/lib/status/document-status/document-status-labels';
import {
  QUOTES_LIST_TAB_VALUES,
  type QuotesListTab,
  toQuotesListApiQuery,
  useQuotesListDeepLink,
} from '@/modules/quotes/lib/list-deeplink';
import { fetchQuotes, quotesQueryKeys } from '@/modules/quotes/lib/quotes-api';
import { EntityDataGrid } from '@/shared/table/entity-data-grid/render/entity-data-grid';
import { EntityDataGridFilters } from '@/shared/table/entity-data-grid/render/entity-data-grid-filters';
import { EntityDataGridTabs } from '@/shared/table/entity-data-grid/render/entity-data-grid-tabs';
import { createListFilterFields } from '@/shared/table/entity-data-grid/list-filter/list-filter-fields';
import { useEntityListPage } from '@/shared/table/entity-data-grid/server-state/use-entity-list-page';
import { buttonLinkProps } from '@/shared/ui/button-link-props';

const DEFAULT_TAB = 'all' satisfies QuotesListTab;

const QUOTE_FILTER_FIELDS = createListFilterFields({
  searchPlaceholder: 'Número, título, cliente...',
  statusOptions: DOCUMENT_STATUS_OPTIONS,
});

function quotesTabLabel(value: QuotesListTab): string {
  return value === 'all' ? 'Todas' : DOCUMENT_STATUS_LABELS[value];
}

export function QuotesListView() {
  const [{ tab, ...listQuery }, setDeepLink] = useQuotesListDeepLink();

  const {
    query,
    items: quotes,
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
    toApiQuery: toQuotesListApiQuery,
    queryKey: quotesQueryKeys.list,
    fetchList: fetchQuotes,
    columns: quotesColumns,
    getRowId: (row) => row.id,
    tabs: QUOTES_LIST_TAB_VALUES,
    tabLabel: quotesTabLabel,
  });

  const createAction = (
    <Button
      type="button"
      className="w-full sm:w-auto"
      {...buttonLinkProps}
      render={<Link href="/quotes/new" />}
    >
      <PlusIcon className="size-4" aria-hidden />
      Nueva cotización
    </Button>
  );

  return (
    <>
      {query.isError ? (
        <p className="text-sm text-destructive" role="alert">
          {query.error instanceof Error
            ? query.error.message
            : 'No se pudieron cargar las cotizaciones'}
        </p>
      ) : null}

      {isZeroState ? (
        <QuotesEmptyState filtered={false} />
      ) : (
        <EntityDataGrid
          table={table}
          recordCount={total}
          isLoading={query.isPending && !query.isPlaceholderData}
          mobileView={<QuotesCardList quotes={quotes} />}
          emptyMessage="No hay cotizaciones que coincidan."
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
              fields={QUOTE_FILTER_FIELDS}
              query={chipQuery}
              onQueryChange={onFilterQueryChange}
            />
          }
        />
      )}
    </>
  );
}
