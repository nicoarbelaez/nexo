'use client';

import type { UniqueIdentifier } from '@dnd-kit/core';
import { CheckIcon } from 'lucide-react';

import { KanbanOverlay } from '@/components/reui/kanban';
import { QuoteFormFeatureCard } from '@/modules/quotes/components/quote-form/quote-form-features/feature/feature-card';
import type { FeatureCardForm } from '@/modules/quotes/components/quote-form/quote-form-features/item-keys';
import { SortableItemRow } from '@/shared/forms/sortable-item-list/sortable-item-row';

type FeatureDndOverlayProps = {
  cards: FeatureCardForm[];
};

function findItem(cards: FeatureCardForm[], id: UniqueIdentifier) {
  for (const card of cards) {
    const item = card.items.find((entry) => entry.key === id);
    if (item) return item;
  }
  return null;
}

/** No-op: the overlay only mirrors the dragged card, it never commits edits. */
function noop() {}

export function FeatureDndOverlay({ cards }: FeatureDndOverlayProps) {
  return (
    <KanbanOverlay>
      {({ value, variant }) => {
        if (variant === 'column') {
          const card = cards.find((entry) => entry.key === value);
          return card ? (
            <QuoteFormFeatureCard
              card={card}
              onChange={noop}
              fieldErrors={{}}
              sectionIndex={null}
            />
          ) : null;
        }
        const item = findItem(cards, value);
        return item ? (
          <SortableItemRow
            text={item.text}
            ariaLabel="Ítem"
            editable={false}
            leadingIcon={
              <CheckIcon
                className="mt-1 size-3.5 shrink-0 text-tertiary"
                aria-hidden
              />
            }
          />
        ) : null;
      }}
    </KanbanOverlay>
  );
}
