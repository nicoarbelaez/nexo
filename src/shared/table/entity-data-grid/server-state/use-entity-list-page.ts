'use client';

import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query';

import type { EntityDataGridTab } from '@/shared/table/entity-data-grid/render/entity-data-grid-tabs';
import { isListZeroState } from '@/shared/table/entity-data-grid/query/is-list-zero-state';
import {
  listHasActiveFilters,
  pickListFilterQuery,
  type ListFilterQuery,
} from '@/shared/table/entity-data-grid/query/list-filters-query';
import type { ListQueryState } from '@/shared/table/entity-data-grid/server-state/server-data-grid-state';
import {
  useServerDataGrid,
  type ServerDataGridColumns,
} from '@/shared/table/entity-data-grid/server-state/use-server-data-grid';
import type { PaginatedResult } from '@/shared/pagination/pagination-result';

type EntityListQuery<TSort extends string> = ListFilterQuery & ListQueryState<TSort>;

export type UseEntityListPageOptions<
  TData extends object,
  TTab extends string,
  TSort extends string,
  TApiQuery,
> = {
  tab: TTab;
  listQuery: EntityListQuery<TSort>;
  defaultTab: TTab;
  setDeepLink: (patch: Partial<EntityListQuery<TSort> & { tab: TTab }>) => unknown;
  toApiQuery: (tab: TTab, listQuery: EntityListQuery<TSort>) => TApiQuery;
  queryKey: (apiQuery: TApiQuery) => readonly unknown[];
  fetchList: (apiQuery: TApiQuery) => Promise<PaginatedResult<TData>>;
  columns: ServerDataGridColumns<TData>;
  getRowId: (row: TData) => string;
  tabs: readonly TTab[];
  tabLabel: (tab: TTab) => string;
};

export type UseEntityListPageResult<TData extends object, TTab extends string> = {
  query: UseQueryResult<PaginatedResult<TData>>;
  items: TData[];
  total: number;
  chipQuery: ListFilterQuery;
  hasCommittedFilters: boolean;
  tabOptions: EntityDataGridTab<TTab>[];
  table: ReturnType<typeof useServerDataGrid<TData, string>>;
  isZeroState: boolean;
  onTabChange: (next: TTab) => void;
  onFilterQueryChange: (patch: Partial<ListFilterQuery>) => void;
};

/**
 * Shared data-fetching/state-wiring layer behind an entity's server-driven
 * list page: chip-query construction, the list query itself, zero-state
 * calculation, tab-count mapping and the grid binding. Callers keep the JSX
 * composition (empty state, mobile view, create action) entity-specific.
 */
export function useEntityListPage<
  TData extends object,
  TTab extends string,
  TSort extends string,
  TApiQuery,
>({
  tab,
  listQuery,
  defaultTab,
  setDeepLink,
  toApiQuery,
  queryKey,
  fetchList,
  columns,
  getRowId,
  tabs,
  tabLabel,
}: UseEntityListPageOptions<TData, TTab, TSort, TApiQuery>): UseEntityListPageResult<TData, TTab> {
  const chipQuery = pickListFilterQuery(listQuery);
  const hasCommittedFilters = listHasActiveFilters({ ...chipQuery, tab }, defaultTab);

  const apiQuery = toApiQuery(tab, listQuery);

  const query = useQuery({
    queryKey: queryKey(apiQuery),
    queryFn: () => fetchList(apiQuery),
    placeholderData: keepPreviousData,
  });

  const items = query.data?.data ?? [];
  const total = query.data?.meta.total ?? 0;
  const counts = query.data?.meta.counts;

  const tabOptions: EntityDataGridTab<TTab>[] = tabs.map((value) => ({
    value,
    label: tabLabel(value),
    count: counts?.[value],
  }));

  const table = useServerDataGrid({
    columns,
    data: items,
    total,
    getRowId,
    query: {
      page: listQuery.page,
      perPage: listQuery.perPage,
      sort: listQuery.sort,
      order: listQuery.order,
      search: listQuery.search,
    },
    onQueryChange: (patch) => {
      void setDeepLink(patch);
    },
  });

  const isZeroState = isListZeroState({
    isError: query.isError,
    isFetching: query.isFetching,
    isPlaceholderData: query.isPlaceholderData,
    total,
    hasCommittedFilters,
  });

  return {
    query,
    items,
    total,
    chipQuery,
    hasCommittedFilters,
    tabOptions,
    table,
    isZeroState,
    onTabChange: (next) => {
      void setDeepLink({ tab: next, page: 1 });
    },
    onFilterQueryChange: (patch) => {
      void setDeepLink(patch);
    },
  };
}
