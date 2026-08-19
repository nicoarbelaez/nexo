'use client';

import { useMemo } from 'react';
import { PlusIcon } from 'lucide-react';

import { Kanban, KanbanBoard } from '@/components/reui/kanban';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
import type { QuoteFormSection } from '@/modules/quotes/components/quote-form/quote-form-defaults';
import {
  applyKanbanColumns,
  cardsToKanbanColumns,
  emptyFeatureCard,
  ensureMinFeatureCards,
  ensureTrailingEmptyItem,
  featureCardsToSections,
  sectionSubmitIndex,
  sectionsToFeatureCards,
} from '@/modules/quotes/components/quote-form/quote-form-features/cards-sync';
import { selectQuoteFormFieldErrors } from '@/modules/quotes/lib/quote-form-error-map';
import { QuoteFormFeatureCard } from '@/modules/quotes/components/quote-form/quote-form-features/feature/feature-card';
import { FeatureDndOverlay } from '@/modules/quotes/components/quote-form/quote-form-features/dnd/feature-dnd-overlay';
import { featureCardsGridClassName } from '@/modules/quotes/components/quote-form/quote-form-features/feature/feature-ui-classes';
import {
  MAX_FEATURE_CARDS,
  MIN_FEATURE_CARDS,
  type FeatureCardForm,
  type FeatureCardItemForm,
} from '@/modules/quotes/components/quote-form/quote-form-features/item-keys';
import type { QuoteFormApi } from '@/modules/quotes/components/quote-form/use-quote-form';
import { useFormSectionSync } from '@/shared/forms/section/section-sync/use-form-section-sync';
import { FormSection } from '@/shared/forms/section/form-section/form-section';

type QuoteFormFeaturesSectionProps = {
  form: QuoteFormApi;
};

function withTrailingEmptyItems(
  cards: FeatureCardForm[],
): FeatureCardForm[] {
  return ensureMinFeatureCards(
    cards.map((card) => ({
      ...card,
      items: ensureTrailingEmptyItem(card.items),
    })),
  );
}

export function QuoteFormFeaturesSection({
  form,
}: QuoteFormFeaturesSectionProps) {
  const { state: cards, commit } = useFormSectionSync<
    FeatureCardForm[],
    QuoteFormSection[]
  >({
    form,
    field: 'sections',
    fromField: (sections) =>
      withTrailingEmptyItems(sectionsToFeatureCards(sections)),
    normalize: withTrailingEmptyItems,
    toField: (state, sections) => featureCardsToSections(state, sections),
  });

  const columns = useMemo(() => cardsToKanbanColumns(cards), [cards]);

  function handleColumnsChange(
    nextColumns: Record<string, FeatureCardItemForm[]>,
  ) {
    const next = applyKanbanColumns(cards, nextColumns);
    if (!next) return;
    commit(next);
  }

  function addCard() {
    if (cards.length >= MAX_FEATURE_CARDS) return;
    commit([...cards, emptyFeatureCard()]);
  }

  function removeCard(key: string) {
    if (cards.length <= MIN_FEATURE_CARDS) return;
    commit(cards.filter((entry) => entry.key !== key));
  }

  const canRemoveCard = cards.length > MIN_FEATURE_CARDS;

  return (
    <FormSection
      title="Principales funcionalidades"
      description="Cards con icono, título e ítems reordenables (máx. 6 cards, 7 ítems)."
      action={
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-11 shrink-0"
          disabled={cards.length >= MAX_FEATURE_CARDS}
          onClick={addCard}
        >
          <PlusIcon className="size-4" aria-hidden />
          Agregar
        </Button>
      }
    >
      <form.Subscribe
        selector={(state) => ({
          fieldErrors: selectQuoteFormFieldErrors(state),
          sections: state.values.sections,
        })}
      >
        {({ fieldErrors, sections }) => (
          <>
            {fieldErrors['sections'] ? (
              <FieldError
                errors={[{ message: fieldErrors['sections'] }]}
                className="px-4 pt-3"
              />
            ) : null}
            <div className="p-3 sm:p-4">
              <Kanban
                value={columns}
                onValueChange={handleColumnsChange}
                getItemValue={(item) => item.key}
              >
                <KanbanBoard className={featureCardsGridClassName}>
                  {cards.map((card, cardIndex) => (
                    <QuoteFormFeatureCard
                      key={card.key}
                      card={card}
                      fieldErrors={fieldErrors}
                      sectionIndex={sectionSubmitIndex(sections, cardIndex)}
                      onChange={(nextCard) =>
                        commit(
                          cards.map((entry) =>
                            entry.key === nextCard.key ? nextCard : entry,
                          ),
                        )
                      }
                      onRemove={
                        canRemoveCard
                          ? () => removeCard(card.key)
                          : undefined
                      }
                    />
                  ))}
                </KanbanBoard>
                <FeatureDndOverlay cards={cards} />
              </Kanban>
            </div>
          </>
        )}
      </form.Subscribe>
    </FormSection>
  );
}
