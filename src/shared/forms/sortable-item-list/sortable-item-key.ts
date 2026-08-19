const sortableItemKeySeqByPrefix = new Map<string, number>();

/** Stable UI key for dnd; not persisted. */
export function createSortableItemKey(prefix = 'item'): string {
  const prev = sortableItemKeySeqByPrefix.get(prefix) ?? 0;
  const next = prev + 1;
  sortableItemKeySeqByPrefix.set(prefix, next);
  return `${prefix}-${next}`;
}

export function resetSortableItemKeySeqForTests() {
  sortableItemKeySeqByPrefix.clear();
}
