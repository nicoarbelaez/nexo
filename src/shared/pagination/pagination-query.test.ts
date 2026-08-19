import { describe, expect, it } from 'vitest';

import { buildOrderBy, toPrismaPage } from '@/shared/pagination/pagination-query';

describe('toPrismaPage', () => {
  it('computes skip/take for page 1', () => {
    expect(toPrismaPage({ page: 1, perPage: 20 })).toEqual({
      skip: 0,
      take: 20,
    });
  });

  it('computes skip/take for a later page', () => {
    expect(toPrismaPage({ page: 3, perPage: 10 })).toEqual({
      skip: 20,
      take: 10,
    });
  });
});

describe('buildOrderBy', () => {
  const allowed = ['createdAt', 'displayName'] as const;

  it('uses the requested sort field when allowed', () => {
    expect(
      buildOrderBy({ sort: 'displayName', order: 'asc' }, { allowed, fallback: 'createdAt' }),
    ).toEqual({ displayName: 'asc' });
  });

  it('falls back when the sort field is outside the allowlist', () => {
    expect(
      buildOrderBy(
        { sort: 'notAllowed' as (typeof allowed)[number], order: 'asc' },
        { allowed, fallback: 'createdAt' },
      ),
    ).toEqual({ createdAt: 'asc' });
  });

  it('defaults order to desc when missing', () => {
    expect(buildOrderBy({ sort: 'createdAt' }, { allowed, fallback: 'createdAt' })).toEqual({
      createdAt: 'desc',
    });
  });
});
