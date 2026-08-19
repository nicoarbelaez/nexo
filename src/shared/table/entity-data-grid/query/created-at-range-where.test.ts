import { describe, expect, it } from 'vitest';

import { buildCreatedAtRangeWhere } from '@/shared/table/entity-data-grid/query/created-at-range-where';

describe('buildCreatedAtRangeWhere', () => {
  it('returns empty when both bounds are missing', () => {
    expect(buildCreatedAtRangeWhere({})).toEqual({});
  });

  it('builds an inclusive createdAt range from ISO dates', () => {
    expect(
      buildCreatedAtRangeWhere({
        createdFrom: '2026-01-01',
        createdTo: '2026-01-31',
      }),
    ).toEqual({
      createdAt: {
        gte: new Date('2026-01-01T00:00:00.000Z'),
        lte: new Date('2026-01-31T23:59:59.999Z'),
      },
    });
  });
});
