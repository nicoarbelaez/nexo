import { describe, expect, it } from 'vitest';

import { buildPaginatedResult } from '@/shared/pagination/pagination-result';

describe('buildPaginatedResult', () => {
  it('builds meta for a middle page', () => {
    const result = buildPaginatedResult([1, 2], 25, { page: 2, perPage: 10 });
    expect(result).toEqual({
      data: [1, 2],
      meta: {
        page: 2,
        perPage: 10,
        total: 25,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: true,
      },
    });
  });

  it('totalPages is 1 when total is 0', () => {
    const result = buildPaginatedResult([], 0, { page: 1, perPage: 20 });
    expect(result.meta.totalPages).toBe(1);
    expect(result.meta.hasNextPage).toBe(false);
    expect(result.meta.hasPreviousPage).toBe(false);
  });

  it('hasNextPage is false on the last page', () => {
    const result = buildPaginatedResult([1], 21, { page: 3, perPage: 10 });
    expect(result.meta.totalPages).toBe(3);
    expect(result.meta.hasNextPage).toBe(false);
    expect(result.meta.hasPreviousPage).toBe(true);
  });

  it('hasPreviousPage is false on the first page', () => {
    const result = buildPaginatedResult([1], 5, { page: 1, perPage: 10 });
    expect(result.meta.hasPreviousPage).toBe(false);
  });

  it('merges an optional extra-meta object into meta', () => {
    const result = buildPaginatedResult(
      [1, 2],
      25,
      { page: 2, perPage: 10 },
      {
        counts: { active: 12, archived: 3, all: 15 },
      },
    );
    expect(result.meta).toEqual({
      page: 2,
      perPage: 10,
      total: 25,
      totalPages: 3,
      hasNextPage: true,
      hasPreviousPage: true,
      counts: { active: 12, archived: 3, all: 15 },
    });
  });

  it('omitting extra-meta leaves meta unchanged', () => {
    const withoutExtra = buildPaginatedResult([1], 5, { page: 1, perPage: 10 });
    expect(withoutExtra.meta).toEqual({
      page: 1,
      perPage: 10,
      total: 5,
      totalPages: 1,
      hasNextPage: false,
      hasPreviousPage: false,
    });
    expect('counts' in withoutExtra.meta).toBe(false);
  });
});
