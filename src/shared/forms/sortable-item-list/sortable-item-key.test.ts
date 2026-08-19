import { beforeEach, describe, expect, it } from 'vitest';

import {
  createSortableItemKey,
  resetSortableItemKeySeqForTests,
} from '@/shared/forms/sortable-item-list/sortable-item-key';

describe('createSortableItemKey', () => {
  beforeEach(() => {
    resetSortableItemKeySeqForTests();
  });

  it('creates unique keys', () => {
    expect(createSortableItemKey()).not.toBe(createSortableItemKey());
  });

  it('prefixes the key with the given prefix, default "item"', () => {
    expect(createSortableItemKey()).toBe('item-1');
    expect(createSortableItemKey('card')).toBe('card-1');
  });
});
