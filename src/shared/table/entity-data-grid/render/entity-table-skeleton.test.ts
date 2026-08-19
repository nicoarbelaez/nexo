import { describe, expect, it } from 'vitest';

import { ENTITY_TABLE_SKELETON_ROW_COUNT } from '@/shared/table/entity-data-grid/render/entity-table-skeleton';

describe('EntityTableSkeleton', () => {
  it('uses a short ReUI table pattern instead of pageSize empty rows', () => {
    expect(ENTITY_TABLE_SKELETON_ROW_COUNT).toBe(8);
    expect(ENTITY_TABLE_SKELETON_ROW_COUNT).toBeLessThan(20);
  });
});
