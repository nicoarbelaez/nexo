import { beforeEach, describe, expect, it } from 'vitest';

import { resetSortableItemKeySeqForTests } from '@/shared/forms/sortable-item-list/sortable-item-key';
import {
  draggableItems,
  ensureTrailingEmptyItem,
  insertItemAfter,
  removeItem,
  sanitizeItemText,
} from '@/shared/forms/sortable-item-list/sortable-item-ops';

type Item = { key: string; text: string };

describe('sanitizeItemText', () => {
  it('strips newlines and caps at maxChars', () => {
    expect(sanitizeItemText('a\nb\nc', 100)).toBe('abc');
    expect(sanitizeItemText('x'.repeat(120), 100).length).toBe(100);
  });
});

describe('ensureTrailingEmptyItem', () => {
  beforeEach(() => {
    resetSortableItemKeySeqForTests();
  });

  it('appends an empty slot when the last item has text', () => {
    const next = ensureTrailingEmptyItem<Item>([{ key: 'a', text: 'Uno' }], 7);
    expect(next).toHaveLength(2);
    expect(next[1]?.text).toBe('');
  });

  it('does not exceed maxItems', () => {
    const items: Item[] = Array.from({ length: 7 }, (_, i) => ({
      key: String(i),
      text: `i${i}`,
    }));
    expect(ensureTrailingEmptyItem(items, 7)).toHaveLength(7);
  });
});

describe('insertItemAfter', () => {
  beforeEach(() => {
    resetSortableItemKeySeqForTests();
  });

  it('inserts an empty item after the given index', () => {
    const next = insertItemAfter<Item>(
      [
        { key: 'a', text: 'Uno' },
        { key: 'b', text: '' },
      ],
      0,
      7,
    );
    expect(next[1]?.text).toBe('');
    expect(next.length).toBeGreaterThanOrEqual(2);
  });

  it('is a no-op when already at maxItems', () => {
    const items: Item[] = Array.from({ length: 7 }, (_, i) => ({
      key: String(i),
      text: `i${i}`,
    }));
    expect(insertItemAfter(items, 0, 7)).toEqual(items);
  });
});

describe('removeItem', () => {
  beforeEach(() => {
    resetSortableItemKeySeqForTests();
  });

  it('removes the item with the given key and keeps a trailing empty slot', () => {
    const items: Item[] = [
      { key: 'a', text: 'Uno' },
      { key: 'b', text: 'Dos' },
      { key: 'c', text: '' },
    ];
    const next = removeItem(items, 'a', 7);
    expect(next.map((i) => i.key)).toEqual(['b', 'c']);
    expect(next.at(-1)?.text).toBe('');
  });

  it('is a no-op when the key does not exist', () => {
    const items: Item[] = [
      { key: 'a', text: 'Uno' },
      { key: 'b', text: '' },
    ];
    expect(removeItem(items, 'missing', 7)).toEqual(items);
  });

  it('is a no-op when targeting the trailing composer itself', () => {
    const items: Item[] = [
      { key: 'a', text: 'Uno' },
      { key: 'b', text: '' },
    ];
    expect(removeItem(items, 'b', 7)).toEqual(items);
  });
});

describe('draggableItems', () => {
  it('omits the trailing empty composer', () => {
    const items: Item[] = [
      { key: 'a1', text: 'Uno' },
      { key: 'a2', text: '' },
    ];
    expect(draggableItems(items)).toEqual([{ key: 'a1', text: 'Uno' }]);
  });

  it('returns [] for an empty list', () => {
    expect(draggableItems<Item>([])).toEqual([]);
  });
});
