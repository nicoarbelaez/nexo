'use client';

import { useMemo } from 'react';
import type { ColumnDef, PaginationState, SortingState, Updater } from '@tanstack/react-table';

import { useAppTable, type AppTableFeatures } from '@/shared/table/create-table';
import {
  resolvePaginationChange,
  resolveSortingChange,
  toPageCount,
  toPaginationState,
  toSortingState,
  type ListQueryState,
} from '@/shared/table/entity-data-grid/server-state/server-data-grid-state';

export type ServerDataGridColumns<TData extends object> = ColumnDef<AppTableFeatures, TData>[];

type UseServerDataGridOptions<TData extends object, TSort extends string> = {
  columns: ServerDataGridColumns<TData>;
  data: TData[];
  /** Row count of the whole result set, not of the current page. */
  total: number;
  getRowId: (row: TData) => string;
  query: ListQueryState<TSort>;
  onQueryChange: (patch: Partial<ListQueryState<TSort>>) => void;
};

/**
 * Binds a TanStack table to server-driven paging, sorting and search.
 *
 * Everything is `manual*`: the grid never slices or reorders rows itself, it
 * only reports intent. The single source of truth is `query`, which the caller
 * keeps in the URL — so a page reload or a shared link lands on the same view
 * (AGENTS.md §1g).
 */
export function useServerDataGrid<TData extends object, TSort extends string>({
  columns,
  data,
  total,
  getRowId,
  query,
  onQueryChange,
}: UseServerDataGridOptions<TData, TSort>) {
  const pagination = useMemo(() => toPaginationState(query), [query]);
  const sorting = useMemo(() => toSortingState(query), [query]);
  const pageCount = toPageCount(total, query.perPage);

  return useAppTable({
    columns,
    data,
    getRowId,
    pageCount,
    rowCount: total,
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    state: { pagination, sorting },
    onPaginationChange: (updater: Updater<PaginationState>) => {
      onQueryChange(resolvePaginationChange(query, updater));
    },
    onSortingChange: (updater: Updater<SortingState>) => {
      onQueryChange(resolveSortingChange(query, updater));
    },
  });
}
