import { describe, expect, it } from 'vitest';

import { assertPrismaDelegates, missingPrismaDelegates } from '@/lib/prisma/prisma-delegates';

describe('prisma-delegates', () => {
  it('reports missing document on a pre-migration client shape', () => {
    expect(
      missingPrismaDelegates({
        user: {},
        client: {},
      }),
    ).toEqual(['document']);
  });

  it('passes when required delegates exist', () => {
    expect(
      missingPrismaDelegates({
        user: {},
        client: {},
        document: { findMany: () => undefined },
      }),
    ).toEqual([]);
  });

  it('throws a restart-oriented message when stale', () => {
    expect(() => assertPrismaDelegates({ user: {}, client: {} })).toThrow(
      /Prisma client stale: missing document/,
    );
  });
});
