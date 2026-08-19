'use client';

import { CheckIcon, Trash2Icon } from 'lucide-react';

import { KanbanColumn, KanbanColumnContent } from '@/components/reui/kanban';
import { Frame, FrameHeader, FramePanel } from '@/components/reui/frame';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { FieldError } from '@/components/ui/field';
import { FormCardHeader } from '@/shared/forms/card-header/form-card-header';
import {
  ensureTrailingEmptyItem,
  sectionItemSubmitIndex,
} from '@/modules/quotes/components/quote-form/quote-form-features/cards-sync';
import { featureColumnHandleClassName } from '@/modules/quotes/components/quote-form/quote-form-features/feature/feature-ui-classes';
import {
  MAX_FEATURE_ITEM_CHARS,
  MAX_FEATURE_ITEMS,
  type FeatureCardForm,
} from '@/modules/quotes/components/quote-form/quote-form-features/item-keys';
import { SortableColumnHandle } from '@/shared/forms/sortable-item-list/sortable-item-handle';
import { SortableItemList } from '@/shared/forms/sortable-item-list/sortable-item-list';

type QuoteFormFeatureCardProps = {
  card: FeatureCardForm;
  onChange: (card: FeatureCardForm) => void;
  /** Omitted when this is the last remaining card (minimum 1). */
  onRemove?: () => void;
  /** `errorMap.onSubmit.fields`, read once by the section and passed down. */
  fieldErrors: Record<string, string>;
  /** This card's index in the validated `sections` array, or `null` if it won't submit. */
  sectionIndex: number | null;
};

export function QuoteFormFeatureCard({
  card,
  onChange,
  onRemove,
  fieldErrors,
  sectionIndex,
}: QuoteFormFeatureCardProps) {
  const titleError =
    sectionIndex != null
      ? fieldErrors[`sections[${sectionIndex}].title`]
      : undefined;
  const itemsAggregateError =
    sectionIndex != null
      ? fieldErrors[`sections[${sectionIndex}].items`]
      : undefined;

  return (
    <KanbanColumn value={card.key} className="min-w-0">
      <Frame spacing="sm" stacked>
        <FrameHeader>
          <FormCardHeader
            icon={card.icon}
            title={card.title}
            onIconChange={(icon) => onChange({ ...card, icon })}
            onTitleChange={(title) => onChange({ ...card, title })}
            titleAriaLabel="Título de la funcionalidad"
            titleInvalid={Boolean(titleError)}
            actions={
              <>
                {onRemove ? (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={onRemove}
                          aria-label="Eliminar card"
                          className={featureColumnHandleClassName}
                        >
                          <Trash2Icon />
                        </Button>
                      }
                    />
                    <TooltipContent>Eliminar card</TooltipContent>
                  </Tooltip>
                ) : null}

                <Tooltip>
                  <TooltipTrigger
                    render={
                      <SortableColumnHandle
                        label="Reordenar card"
                        className={featureColumnHandleClassName}
                      />
                    }
                  />
                  <TooltipContent>Reordenar card</TooltipContent>
                </Tooltip>
              </>
            }
          />
          {titleError ? <FieldError errors={[{ message: titleError }]} /> : null}
        </FrameHeader>
        <FramePanel>
          <KanbanColumnContent value={card.key} className="flex flex-col">
            <SortableItemList
              items={card.items}
              maxItems={MAX_FEATURE_ITEMS}
              maxChars={MAX_FEATURE_ITEM_CHARS}
              renderLeadingIcon={() => (
                <CheckIcon className="text-tertiary mt-1 size-3.5 shrink-0" aria-hidden />
              )}
              onChange={(items) =>
                onChange({
                  ...card,
                  items: ensureTrailingEmptyItem(items),
                })
              }
              getItemError={(_item, index) => {
                if (sectionIndex == null) return undefined;
                const submitIndex = sectionItemSubmitIndex(card.items, index);
                if (submitIndex == null) return undefined;
                return fieldErrors[
                  `sections[${sectionIndex}].items[${submitIndex}].text`
                ];
              }}
              keyPrefix="feature-item"
            />
            {itemsAggregateError ? (
              <FieldError errors={[{ message: itemsAggregateError }]} className="px-1" />
            ) : null}
          </KanbanColumnContent>
        </FramePanel>
      </Frame>
    </KanbanColumn>
  );
}
