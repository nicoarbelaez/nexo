import { describe, expect, it } from 'vitest';

import { EMPTY_LIST_FILTER_QUERY } from '@/shared/table/entity-data-grid/query/list-filters-query';
import {
  debouncedListFilterPatch,
  immediateListFilterPatch,
} from '@/shared/table/entity-data-grid/list-filter/list-filter-url-patch';

describe('immediateListFilterPatch', () => {
  it('does not write the URL while typing in text chips', () => {
    expect(
      immediateListFilterPatch(
        { ...EMPTY_LIST_FILTER_QUERY, search: 'QA' },
        EMPTY_LIST_FILTER_QUERY,
      ),
    ).toBeNull();
  });

  it('flushes empty text immediately so clear is not debounced', () => {
    expect(
      immediateListFilterPatch(EMPTY_LIST_FILTER_QUERY, {
        ...EMPTY_LIST_FILTER_QUERY,
        search: 'QA',
      }),
    ).toEqual({
      search: '',
      phone: '',
      taxId: '',
      page: 1,
    });
  });

  it('writes status and dates on the same tick', () => {
    expect(
      immediateListFilterPatch(
        {
          ...EMPTY_LIST_FILTER_QUERY,
          status: 'prospect',
          createdFrom: '2026-08-08',
          createdTo: '2026-08-14',
        },
        EMPTY_LIST_FILTER_QUERY,
      ),
    ).toEqual({
      status: 'prospect',
      statusOp: 'is',
      createdFrom: '2026-08-08',
      createdTo: '2026-08-14',
      page: 1,
    });
  });

  it('writes the status operator immediately (regression: operator must not be dropped)', () => {
    expect(
      immediateListFilterPatch(
        { ...EMPTY_LIST_FILTER_QUERY, status: 'active', statusOp: 'isNot' },
        { ...EMPTY_LIST_FILTER_QUERY, status: 'active' },
      ),
    ).toEqual({
      status: 'active',
      statusOp: 'isNot',
      createdFrom: '',
      createdTo: '',
      page: 1,
    });
  });

  it('writes the text operators immediately when only the operator changed', () => {
    expect(
      immediateListFilterPatch(
        { ...EMPTY_LIST_FILTER_QUERY, phone: '300', phoneOp: 'notContains' },
        { ...EMPTY_LIST_FILTER_QUERY, phone: '300' },
      ),
    ).toEqual({
      searchOp: 'contains',
      phoneOp: 'notContains',
      taxIdOp: 'contains',
      page: 1,
    });
  });
});

describe('debouncedListFilterPatch', () => {
  it('pushes text chips (and their operator) after the input has settled', () => {
    expect(
      debouncedListFilterPatch(
        { ...EMPTY_LIST_FILTER_QUERY, search: 'QA' },
        EMPTY_LIST_FILTER_QUERY,
      ),
    ).toEqual({
      search: 'QA',
      searchOp: 'contains',
      phone: '',
      phoneOp: 'contains',
      taxId: '',
      taxIdOp: 'contains',
      page: 1,
    });
  });

  it('is a no-op when the URL already matches the draft', () => {
    const query = { ...EMPTY_LIST_FILTER_QUERY, search: 'QA' };
    expect(debouncedListFilterPatch(query, query)).toBeNull();
  });
});
