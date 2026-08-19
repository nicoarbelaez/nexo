import { describe, expect, it } from 'vitest';

import { isListZeroState } from '@/shared/table/entity-data-grid/query/is-list-zero-state';

describe('isListZeroState', () => {
  const idle = {
    isError: false,
    isFetching: false,
    isPlaceholderData: false,
    total: 0,
    hasCommittedFilters: false,
  };

  it('is true only for a settled empty catalog with no URL filters', () => {
    expect(isListZeroState(idle)).toBe(true);
  });

  it('stays on the grid while a search is committed or a refetch is in flight', () => {
    expect(isListZeroState({ ...idle, hasCommittedFilters: true })).toBe(false);
    expect(isListZeroState({ ...idle, isFetching: true })).toBe(false);
    expect(isListZeroState({ ...idle, isPlaceholderData: true })).toBe(false);
    expect(isListZeroState({ ...idle, total: 12 })).toBe(false);
    expect(isListZeroState({ ...idle, isError: true })).toBe(false);
  });
});
