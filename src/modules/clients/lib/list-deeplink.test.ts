import { describe, expect, it } from 'vitest';
import { createLoader } from 'nuqs/server';

import { clientsListDeepLinkParsers } from '@/modules/clients/lib/list-deeplink';

const load = createLoader(clientsListDeepLinkParsers);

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

describe('clientsListDeepLinkParsers', () => {
  it('defaults to active', () => {
    expect(load('')).toEqual({ tab: 'active', ...LIST_QUERY_DEFAULTS });
  });

  it('parses archived', () => {
    expect(load('?tab=archived')).toEqual({
      tab: 'archived',
      ...LIST_QUERY_DEFAULTS,
    });
  });
});
