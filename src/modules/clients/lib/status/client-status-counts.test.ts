import { describe, expect, it } from 'vitest';

import { computeClientStatusCounts } from '@/modules/clients/lib/status/client-status-counts';

describe('computeClientStatusCounts', () => {
  it('maps groupBy rows into active/archived/all tab counts', () => {
    const counts = computeClientStatusCounts([
      { status: 'active', _count: 12 },
      { status: 'archived', _count: 3 },
      { status: 'prospect', _count: 2 },
    ]);

    expect(counts).toEqual({ active: 12, archived: 3, all: 17 });
  });

  it('yields 0 for statuses missing from the groupBy rows', () => {
    const counts = computeClientStatusCounts([{ status: 'active', _count: 5 }]);

    expect(counts).toEqual({ active: 5, archived: 0, all: 5 });
  });

  it('yields all-zero counts for an empty result set', () => {
    expect(computeClientStatusCounts([])).toEqual({
      active: 0,
      archived: 0,
      all: 0,
    });
  });
});
