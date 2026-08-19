type SortableItem = { key: string; text: string };

export function sanitizeItemText(raw: string, maxChars: number): string {
  return raw.replace(/\n/g, '').slice(0, maxChars);
}

function nextSortableItemKey<T extends SortableItem>(items: T[], keyPrefix: string): string {
  let max = 0;
  const fullPrefix = `${keyPrefix}-`;
  for (const item of items) {
    if (!item.key.startsWith(fullPrefix)) continue;
    const suffix = Number(item.key.slice(fullPrefix.length));
    if (!Number.isInteger(suffix)) continue;
    if (suffix > max) max = suffix;
  }
  return `${keyPrefix}-${max + 1}`;
}

export function ensureTrailingEmptyItem<T extends SortableItem>(
  items: T[],
  maxItems: number,
  keyPrefix = 'item',
): T[] {
  const capped = items.slice(0, maxItems);
  if (capped.length >= maxItems) return capped;
  const last = capped[capped.length - 1];
  if (!last || last.text !== '') {
    return [...capped, { key: nextSortableItemKey(capped, keyPrefix), text: '' } as T];
  }
  return capped;
}

export function insertItemAfter<T extends SortableItem>(
  items: T[],
  index: number,
  maxItems: number,
  keyPrefix = 'item',
): T[] {
  if (items.length >= maxItems) return items;
  const next = [...items];
  const key = nextSortableItemKey(next, keyPrefix);
  next.splice(index + 1, 0, { key, text: '' } as T);
  return ensureTrailingEmptyItem(next, maxItems, keyPrefix).slice(0, maxItems);
}

/**
 * Removes the item with `key`, refilling the trailing composer slot.
 * No-op for an unknown key or for the trailing composer itself (nothing to delete).
 */
export function removeItem<T extends SortableItem>(
  items: T[],
  key: string,
  maxItems: number,
  keyPrefix = 'item',
): T[] {
  const index = items.findIndex((item) => item.key === key);
  if (index === -1) return items;

  const isTrailingComposer = index === items.length - 1 && items[index]?.text === '';
  if (isTrailingComposer) return items;

  const next = [...items.slice(0, index), ...items.slice(index + 1)];
  return ensureTrailingEmptyItem(next, maxItems, keyPrefix);
}

/** Items that participate in Kanban/reorder DnD (excludes trailing empty composer). */
export function draggableItems<T extends SortableItem>(items: T[]): T[] {
  if (items.length === 0) return [];
  const last = items[items.length - 1];
  if (last && last.text === '') return items.slice(0, -1);
  return items;
}
