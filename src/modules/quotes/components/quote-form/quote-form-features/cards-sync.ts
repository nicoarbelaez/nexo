import type { QuoteFormSection } from '@/modules/quotes/components/quote-form/quote-form-defaults';
import {
  createFeatureKey,
  MAX_FEATURE_CARDS,
  MAX_FEATURE_ITEM_CHARS,
  MAX_FEATURE_ITEMS,
  type FeatureCardForm,
  type FeatureCardItemForm,
} from '@/modules/quotes/components/quote-form/quote-form-features/item-keys';
import {
  draggableItems,
  ensureTrailingEmptyItem as ensureTrailingEmptyItemGeneric,
  insertItemAfter as insertItemAfterGeneric,
  removeItem,
  sanitizeItemText,
} from '@/shared/forms/sortable-item-list/sortable-item-ops';

export function sanitizeFeatureItemText(raw: string): string {
  return sanitizeItemText(raw, MAX_FEATURE_ITEM_CHARS);
}

export function ensureTrailingEmptyItem(
  items: FeatureCardItemForm[],
): FeatureCardItemForm[] {
  return ensureTrailingEmptyItemGeneric(
    items,
    MAX_FEATURE_ITEMS,
    'feature-item',
  );
}

export function emptyFeatureCard(icon = ''): FeatureCardForm {
  return {
    key: createFeatureKey('card'),
    icon,
    title: '',
    items: ensureTrailingEmptyItem([]),
  };
}

/** Always at least one composer card (SSR-stable key when seeding empty). */
export function ensureMinFeatureCards(
  cards: FeatureCardForm[],
): FeatureCardForm[] {
  if (cards.length > 0) return cards;
  return [
    {
      key: 'feature-card-1',
      icon: '',
      title: '',
      items: ensureTrailingEmptyItem([]),
    },
  ];
}

export function sectionsToFeatureCards(
  sections: QuoteFormSection[],
): FeatureCardForm[] {
  let featureItemSeq = 0;
  const cards = sections
    .filter((section) => section.kind === 'feature_group')
    .slice(0, MAX_FEATURE_CARDS)
    .map((section, cardIndex) => {
      const icon =
        section.items.find((item) => item.icon)?.icon ??
        section.items[0]?.icon ??
        '';
      const items = ensureTrailingEmptyItem(
        section.items.map((item) => {
          featureItemSeq += 1;
          return {
            key: `feature-item-${featureItemSeq}`,
            text: sanitizeFeatureItemText(item.text),
          };
        }),
      );
      return {
        key: `feature-card-${cardIndex + 1}`,
        icon,
        title: section.title,
        items,
      };
    });
  return ensureMinFeatureCards(cards);
}

function filledItemsForPersist(
  card: FeatureCardForm,
): Array<{ text: string; icon?: string }> {
  const filled = card.items
    .map((item) => ({ text: sanitizeFeatureItemText(item.text).trim() }))
    .filter((item) => item.text.length > 0)
    .slice(0, MAX_FEATURE_ITEMS);

  if (filled.length === 0) {
    return [{ text: '', icon: card.icon || undefined }];
  }

  return filled.map((item, index) => ({
    text: item.text,
    icon: index === 0 ? card.icon || undefined : undefined,
  }));
}

export function featureCardsToSections(
  cards: FeatureCardForm[],
  existingSections: QuoteFormSection[],
): QuoteFormSection[] {
  const featureSections: QuoteFormSection[] = cards
    .slice(0, MAX_FEATURE_CARDS)
    .map((card) => ({
      kind: 'feature_group' as const,
      title: card.title,
      items: filledItemsForPersist(card),
    }));

  const nonFeatures = existingSections.filter(
    (section) => section.kind !== 'feature_group',
  );
  const iconLists = nonFeatures.filter(
    (section) => section.kind === 'icon_list',
  );
  const rest = nonFeatures.filter((section) => section.kind !== 'icon_list');

  return [...iconLists, ...featureSections, ...rest];
}

/**
 * Local feature-card index → its index in the validated `sections` array.
 * Mirrors `featureCardsToSections`'s ordering (icon lists, then feature
 * cards in order, then the rest) plus `toSubmitPayload`'s drop of sections
 * with zero non-blank items. `null` when this card itself won't submit.
 */
export function sectionSubmitIndex(
  sections: QuoteFormSection[],
  cardIndex: number,
): number | null {
  let featureSeen = -1;
  let submitIndex = 0;
  for (const section of sections) {
    const isEmpty = !section.items.some(
      (item) => item.text.trim().length > 0,
    );
    if (section.kind === 'feature_group') {
      featureSeen += 1;
      if (featureSeen === cardIndex) {
        return isEmpty ? null : submitIndex;
      }
    }
    if (!isEmpty) submitIndex += 1;
  }
  return null;
}

/**
 * Local item index (within one card) → its index among that card's
 * non-blank items in the validated payload. `null` when this item itself
 * (blank text) won't submit.
 */
export function sectionItemSubmitIndex(
  items: Array<{ text: string }>,
  itemIndex: number,
): number | null {
  const target = items[itemIndex];
  if (!target || target.text.trim().length === 0) return null;
  let index = 0;
  for (let i = 0; i < itemIndex; i++) {
    if (items[i]!.text.trim().length > 0) index++;
  }
  return index;
}

export function insertItemAfter(
  items: FeatureCardItemForm[],
  index: number,
): FeatureCardItemForm[] {
  return insertItemAfterGeneric(
    items,
    index,
    MAX_FEATURE_ITEMS,
    'feature-item',
  );
}

/**
 * Removes the item with `key`, refilling the trailing composer slot.
 * No-op for an unknown key or for the trailing composer itself (nothing to delete).
 */
export function removeFeatureItem(
  items: FeatureCardItemForm[],
  key: string,
): FeatureCardItemForm[] {
  return removeItem(items, key, MAX_FEATURE_ITEMS, 'feature-item');
}

/** Items that participate in Kanban DnD (excludes trailing empty composer). */
export function draggableFeatureItems(
  items: FeatureCardItemForm[],
): FeatureCardItemForm[] {
  return draggableItems(items);
}

export function cardsToKanbanColumns(
  cards: FeatureCardForm[],
): Record<string, FeatureCardItemForm[]> {
  const columns: Record<string, FeatureCardItemForm[]> = {};
  for (const card of cards) {
    columns[card.key] = draggableFeatureItems(card.items);
  }
  return columns;
}

export function isValidKanbanColumns(
  columns: Record<string, FeatureCardItemForm[]>,
): boolean {
  return Object.values(columns).every(
    (items) => items.length <= MAX_FEATURE_ITEMS,
  );
}

/**
 * Rebuild cards from Kanban column map (key order = card order).
 * Returns null when any column exceeds MAX_FEATURE_ITEMS.
 */
export function applyKanbanColumns(
  cards: FeatureCardForm[],
  columns: Record<string, FeatureCardItemForm[]>,
): FeatureCardForm[] | null {
  if (!isValidKanbanColumns(columns)) return null;
  const byKey = new Map(cards.map((card) => [card.key, card]));
  const next: FeatureCardForm[] = [];
  for (const key of Object.keys(columns)) {
    const prev = byKey.get(key);
    if (!prev) continue;
    next.push({
      ...prev,
      items: ensureTrailingEmptyItem(columns[key] ?? []),
    });
  }
  return next;
}
