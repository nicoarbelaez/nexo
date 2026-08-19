import { describe, expect, it } from 'vitest';

import {
  resolvePaginationChange,
  resolveSortingChange,
  toPageCount,
  toPaginationState,
  toSortingState,
  type ListQueryState,
} from '@/shared/table/entity-data-grid/server-state/server-data-grid-state';

type Sort = 'createdAt' | 'displayName';

const query: ListQueryState<Sort> = {
  page: 3,
  perPage: 20,
  sort: 'createdAt',
  order: 'desc',
  search: '',
};

describe('toPaginationState', () => {
  it('converts the 1-based page to TanStack 0-based pageIndex', () => {
    expect(toPaginationState(query)).toEqual({ pageIndex: 2, pageSize: 20 });
  });

  it('never produces a negative pageIndex', () => {
    expect(toPaginationState({ ...query, page: 0 }).pageIndex).toBe(0);
  });
});

describe('toSortingState', () => {
  it('maps order desc to desc: true', () => {
    expect(toSortingState(query)).toEqual([{ id: 'createdAt', desc: true }]);
  });

  it('maps order asc to desc: false', () => {
    expect(toSortingState({ ...query, order: 'asc' })).toEqual([{ id: 'createdAt', desc: false }]);
  });
});

describe('toPageCount', () => {
  it('rounds up partial pages', () => {
    expect(toPageCount(41, 20)).toBe(3);
  });

  it('returns 1 when there are no records so the grid still renders a page', () => {
    expect(toPageCount(0, 20)).toBe(1);
  });

  it('guards against a zero perPage', () => {
    expect(toPageCount(10, 0)).toBe(1);
  });
});

describe('resolvePaginationChange', () => {
  it('converts a 0-based pageIndex back to a 1-based page', () => {
    expect(resolvePaginationChange(query, { pageIndex: 4, pageSize: 20 })).toEqual({
      page: 5,
      perPage: 20,
    });
  });

  it('accepts a TanStack updater function', () => {
    expect(
      resolvePaginationChange(query, (previous) => ({
        ...previous,
        pageIndex: previous.pageIndex + 1,
      })),
    ).toEqual({ page: 4, perPage: 20 });
  });

  it('returns to page 1 when the page size changes, so the offset stays valid', () => {
    expect(resolvePaginationChange(query, { pageIndex: 2, pageSize: 50 })).toEqual({
      page: 1,
      perPage: 50,
    });
  });
});

describe('resolveSortingChange', () => {
  it('returns to page 1 because the previous offset means nothing under a new order', () => {
    expect(resolveSortingChange(query, [{ id: 'displayName', desc: false }])).toEqual({
      sort: 'displayName',
      order: 'asc',
      page: 1,
    });
  });

  it('accepts a TanStack updater function', () => {
    expect(resolveSortingChange(query, () => [{ id: 'displayName', desc: true }])).toEqual({
      sort: 'displayName',
      order: 'desc',
      page: 1,
    });
  });

  it('keeps the current sort when the grid clears sorting, since the server always needs one', () => {
    expect(resolveSortingChange(query, [])).toEqual({
      sort: 'createdAt',
      order: 'desc',
      page: 1,
    });
  });
});
