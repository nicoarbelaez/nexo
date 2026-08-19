import { describe, expect, it } from 'vitest';
import { createLoader } from 'nuqs/server';

import { quotesListDeepLinkParsers } from '@/modules/quotes/lib/list-deeplink';

const load = createLoader(quotesListDeepLinkParsers);

const CHIP_QUERY_DEFAULTS = {
  phone: '',
  phoneOp: 'contains' as const,
  taxId: '',
  taxIdOp: 'contains' as const,
  status: '',
  statusOp: 'is' as const,
  createdFrom: '',
  createdTo: '',
};

const LIST_QUERY_DEFAULTS = {
  page: 1,
  perPage: 20,
  sort: 'createdAt' as const,
  order: 'desc' as const,
  search: '',
  searchOp: 'contains' as const,
  ...CHIP_QUERY_DEFAULTS,
};

describe('quotesListDeepLinkParsers', () => {
  it('defaults to all', () => {
    expect(load('')).toEqual({ tab: 'all', ...LIST_QUERY_DEFAULTS });
  });

  it('parses a document status tab', () => {
    expect(load('?tab=accepted')).toEqual({
      tab: 'accepted',
      ...LIST_QUERY_DEFAULTS,
    });
  });

  it('ignores an invalid status', () => {
    expect(load('?tab=paid')).toEqual({ tab: 'all', ...LIST_QUERY_DEFAULTS });
  });

  it('parses list query params', () => {
    expect(load('?page=2&perPage=10&sort=total&order=asc&search=acme')).toEqual({
      tab: 'all',
      page: 2,
      perPage: 10,
      sort: 'total',
      order: 'asc',
      search: 'acme',
      searchOp: 'contains',
      ...CHIP_QUERY_DEFAULTS,
    });
  });
});
