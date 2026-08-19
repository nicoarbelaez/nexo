import { describe, expect, it } from 'vitest';

import type { Filter } from '@/components/reui/filters';
import {
  EMPTY_LIST_FILTER_QUERY,
  filtersToListQuery,
  listHasChipFilters,
  listQueryToFilters,
  pickListFilterQuery,
} from '@/shared/table/entity-data-grid/query/list-filters-query';

function filter(field: string, operator: string, values: string[]): Filter<string> {
  return { id: field, field, operator, values };
}

describe('filtersToListQuery', () => {
  it('returns empty strings and default operators when there are no chips', () => {
    expect(filtersToListQuery([])).toEqual(EMPTY_LIST_FILTER_QUERY);
  });

  it('reads search, phone, taxId, status and date range chips, including their operator', () => {
    expect(
      filtersToListQuery([
        filter('search', 'contains', ['acme']),
        filter('phone', 'contains', ['300']),
        filter('taxId', 'contains', ['900']),
        filter('status', 'is', ['prospect']),
        filter('createdAt', 'between', ['2026-01-01', '2026-01-31']),
      ]),
    ).toEqual({
      search: 'acme',
      searchOp: 'contains',
      phone: '300',
      phoneOp: 'contains',
      taxId: '900',
      taxIdOp: 'contains',
      status: 'prospect',
      statusOp: 'is',
      createdFrom: '2026-01-01',
      createdTo: '2026-01-31',
    });
  });

  it('reads the negated operators (regression: operator was previously dropped, no-op bug)', () => {
    expect(
      filtersToListQuery([
        filter('search', 'notContains', ['acme']),
        filter('phone', 'notContains', ['300']),
        filter('taxId', 'notContains', ['900']),
        filter('status', 'isNot', ['prospect']),
      ]),
    ).toEqual({
      search: 'acme',
      searchOp: 'notContains',
      phone: '300',
      phoneOp: 'notContains',
      taxId: '900',
      taxIdOp: 'notContains',
      status: 'prospect',
      statusOp: 'isNot',
      createdFrom: '',
      createdTo: '',
    });
  });

  it('falls back to the default operator for an operator that is not implemented', () => {
    expect(filtersToListQuery([filter('search', 'startsWith', ['acme'])])).toMatchObject({
      search: 'acme',
      searchOp: 'contains',
    });
    expect(filtersToListQuery([filter('status', 'isAnyOf', ['prospect'])])).toMatchObject({
      status: 'prospect',
      statusOp: 'is',
    });
  });

  it('ignores unknown fields', () => {
    expect(filtersToListQuery([filter('priority', 'is', ['high'])])).toEqual(
      EMPTY_LIST_FILTER_QUERY,
    );
  });
});

describe('listQueryToFilters', () => {
  it('always emits a stable search chip', () => {
    expect(listQueryToFilters(EMPTY_LIST_FILTER_QUERY)).toEqual([
      { id: 'search', field: 'search', operator: 'contains', values: [''] },
    ]);
  });

  it('adds optional chips only when they have values, carrying their operator', () => {
    const filters = listQueryToFilters({
      search: 'acme',
      searchOp: 'contains',
      phone: '300',
      phoneOp: 'notContains',
      taxId: '900',
      taxIdOp: 'contains',
      status: 'active',
      statusOp: 'isNot',
      createdFrom: '2026-01-01',
      createdTo: '2026-01-31',
    });

    expect(filters.map((item) => item.field)).toEqual([
      'search',
      'phone',
      'taxId',
      'status',
      'createdAt',
    ]);
    expect(filters.find((f) => f.field === 'phone')?.operator).toBe('notContains');
    expect(filters.find((f) => f.field === 'status')?.operator).toBe('isNot');
  });

  it('round-trips through filtersToListQuery', () => {
    const query = {
      search: 'foo',
      searchOp: 'contains' as const,
      phone: '57',
      phoneOp: 'notContains' as const,
      taxId: '800',
      taxIdOp: 'contains' as const,
      status: 'archived',
      statusOp: 'isNot' as const,
      createdFrom: '2026-02-01',
      createdTo: '2026-02-28',
    };
    expect(filtersToListQuery(listQueryToFilters(query))).toEqual(query);
  });
});

describe('listHasChipFilters', () => {
  it('is false when only an empty search chip would exist', () => {
    expect(listHasChipFilters(EMPTY_LIST_FILTER_QUERY)).toBe(false);
  });

  it('is true when any chip value is set', () => {
    expect(listHasChipFilters({ ...EMPTY_LIST_FILTER_QUERY, phone: '3' })).toBe(true);
    expect(listHasChipFilters({ ...EMPTY_LIST_FILTER_QUERY, search: 'x' })).toBe(true);
  });
});

describe('pickListFilterQuery', () => {
  it('picks only the chip-query fields, dropping extra properties like page/sort/tab', () => {
    const source = {
      ...EMPTY_LIST_FILTER_QUERY,
      search: 'acme',
      page: 2,
      perPage: 20,
      sort: 'createdAt',
      order: 'desc',
      tab: 'active',
    };

    expect(pickListFilterQuery(source)).toEqual({
      ...EMPTY_LIST_FILTER_QUERY,
      search: 'acme',
    });
  });
});
