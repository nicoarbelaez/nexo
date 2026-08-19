import { createSortableItemKey } from '@/shared/forms/sortable-item-list/sortable-item-key';

export const MIN_FEATURE_CARDS = 1;
export const MAX_FEATURE_CARDS = 6;
export const MAX_FEATURE_ITEMS = 7;
export const MAX_FEATURE_ITEM_CHARS = 100;

export type FeatureCardItemForm = {
  key: string;
  text: string;
};

export type FeatureCardForm = {
  key: string;
  icon: string;
  title: string;
  items: FeatureCardItemForm[];
};

/** Stable UI key for dnd; not persisted. */
export function createFeatureKey(prefix = 'feat'): string {
  return createSortableItemKey(prefix);
}

export { resetSortableItemKeySeqForTests as resetFeatureKeySeqForTests } from '@/shared/forms/sortable-item-list/sortable-item-key';
