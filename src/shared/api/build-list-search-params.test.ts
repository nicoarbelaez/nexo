import { describe, expect, it } from 'vitest';

import { buildListSearchParams } from '@/shared/api/build-list-search-params';

describe('buildListSearchParams', () => {
  it('serializes primitive values as strings', () => {
    const params = buildListSearchParams({
      page: 2,
      perPage: 20,
      sort: 'createdAt',
      order: 'desc',
      search: 'acme',
    });
    expect(params.toString()).toBe('page=2&perPage=20&sort=createdAt&order=desc&search=acme');
  });

  it('omits undefined, null, and empty-string values', () => {
    const params = buildListSearchParams({
      page: 1,
      status: undefined,
      clientId: null,
      search: '',
    });
    expect(params.toString()).toBe('page=1');
  });
});
