import type { PaginationState, SortingState, Updater } from '@tanstack/react-table';

/**
 * The list state the server understands, mirrored 1:1 in the URL.
 *
 * `page` is 1-based here (what the API and the address bar speak) while
 * TanStack works with a 0-based `pageIndex` — the two converters below are the
 * only place that offset is allowed to exist.
 */
export type ListQueryState<TSort extends string = string> = {
  page: number;
  perPage: number;
  sort: TSort;
  order: 'asc' | 'desc';
  search: string;
};

function applyUpdater<T>(updater: Updater<T>, previous: T): T {
  return typeof updater === 'function' ? (updater as (old: T) => T)(previous) : updater;
}

export function toPaginationState(query: ListQueryState): PaginationState {
  return {
    pageIndex: Math.max(0, query.page - 1),
    pageSize: query.perPage,
  };
}

export function toSortingState<TSort extends string>(query: ListQueryState<TSort>): SortingState {
  return [{ id: query.sort, desc: query.order === 'desc' }];
}

export function toPageCount(total: number, perPage: number): number {
  if (perPage <= 0) return 1;
  return Math.max(1, Math.ceil(total / perPage));
}

export function resolvePaginationChange<TSort extends string>(
  query: ListQueryState<TSort>,
  updater: Updater<PaginationState>,
): Pick<ListQueryState<TSort>, 'page' | 'perPage'> {
  const next = applyUpdater(updater, toPaginationState(query));
  // A new page size invalidates the current offset, so go back to the start
  // instead of landing the user past the end of the result set.
  const resized = next.pageSize !== query.perPage;

  return {
    page: resized ? 1 : next.pageIndex + 1,
    perPage: next.pageSize,
  };
}

export function resolveSortingChange<TSort extends string>(
  query: ListQueryState<TSort>,
  updater: Updater<SortingState>,
): Pick<ListQueryState<TSort>, 'sort' | 'order' | 'page'> {
  const next = applyUpdater(updater, toSortingState(query));
  // The grid clears sorting on the third header click; the server always needs
  // a deterministic order, so hold the current one rather than send none.
  const first = next[0];

  return {
    sort: (first?.id as TSort) ?? query.sort,
    order: first ? (first.desc ? 'desc' : 'asc') : query.order,
    page: 1,
  };
}
