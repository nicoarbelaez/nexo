'use client';

import { useId } from 'react';

import { Kanban, KanbanColumnContent } from '@/components/reui/kanban';
import { FieldError } from '@/components/ui/field';
import { Label } from '@/components/ui/label';
import type { QuoteFormSection } from '@/modules/quotes/components/quote-form/quote-form-defaults';
import {
  MAX_NOTES_ITEM_CHARS,
  MAX_NOTES_ITEMS,
  NOTES_SECTION_TITLE,
  type NotesItemForm,
} from '@/modules/quotes/components/quote-form/quote-form-notes/notes/notes-item-keys';
import {
  notesFormToSections,
  notesSectionSubmitIndex,
  sectionsToNotesForm,
  type NotesFormState,
} from '@/modules/quotes/components/quote-form/quote-form-notes/notes/notes-sync';
import type { QuoteFormApi } from '@/modules/quotes/components/quote-form/use-quote-form';
import { FormTitleInput } from '@/shared/forms/card-header/title-input';
import { selectQuoteFormFieldErrors } from '@/modules/quotes/lib/quote-form-error-map';
import { useFormSectionSync } from '@/shared/forms/section/section-sync/use-form-section-sync';
import { IconSelect } from '@/shared/forms/icon-select/icon-select';
import { FormSection } from '@/shared/forms/section/form-section/form-section';
import { SortableItemList } from '@/shared/forms/sortable-item-list/sortable-item-list';
import { ensureTrailingEmptyItem } from '@/shared/forms/sortable-item-list/sortable-item-ops';

type QuoteFormNotesSectionProps = {
  form: QuoteFormApi;
};

/** Single implicit Kanban column — Notes has no board, just one reorderable list. */
const NOTES_COLUMN_KEY = 'notes';

export function QuoteFormNotesSection({ form }: QuoteFormNotesSectionProps) {
  const titleId = useId();
  const { state, commit } = useFormSectionSync<
    NotesFormState,
    QuoteFormSection[]
  >({
    form,
    field: 'sections',
    fromField: sectionsToNotesForm,
    normalize: (next) => ({
      ...next,
      items: ensureTrailingEmptyItem(next.items, MAX_NOTES_ITEMS, 'notes-item'),
    }),
    toField: (next, sections) => notesFormToSections(next, sections),
  });

  const hasFilledItems = state.items.some(
    (item) => item.text.trim().length > 0,
  );

  function setItems(items: NotesItemForm[]) {
    commit({ ...state, items });
  }

  function setIcon(key: string, icon: string) {
    setItems(
      state.items.map((item) => (item.key === key ? { ...item, icon } : item)),
    );
  }

  return (
    <form.Subscribe
      selector={(formState) => ({
        fieldErrors: selectQuoteFormFieldErrors(formState),
        notesIndex: notesSectionSubmitIndex(formState.values.sections),
      })}
    >
      {({ fieldErrors, notesIndex }) => {
        const titleError =
          notesIndex != null
            ? fieldErrors[`sections[${notesIndex}].title`]
            : undefined;

        return (
          <FormSection
            title={
              <div className="flex min-w-0 items-center gap-2">
                <FormTitleInput
                  id={titleId}
                  value={state.title}
                  onChange={(title) => commit({ ...state, title })}
                  ariaLabel="Título de las notas"
                  placeholder={NOTES_SECTION_TITLE}
                  invalid={Boolean(titleError)}
                  required={hasFilledItems}
                />
                {hasFilledItems ? (
                  <Label required variant="table" className="shrink-0" />
                ) : null}
              </div>
            }
            description="Lista reordenable de notas con icono opcional por ítem."
          >
            {titleError ? (
              <FieldError
                errors={[{ message: titleError }]}
                className="px-4 pt-3"
              />
            ) : null}
            <div className="p-3 sm:p-4">
              <Kanban
                value={{ [NOTES_COLUMN_KEY]: state.items }}
                onValueChange={(columns) =>
                  setItems(columns[NOTES_COLUMN_KEY] ?? [])
                }
                getItemValue={(item: NotesItemForm) => item.key}
              >
                <KanbanColumnContent value={NOTES_COLUMN_KEY}>
                  <SortableItemList
                    items={state.items}
                    maxItems={MAX_NOTES_ITEMS}
                    maxChars={MAX_NOTES_ITEM_CHARS}
                    onChange={setItems}
                    keyPrefix="notes-item"
                    renderLeadingIcon={(item) => (
                      <IconSelect
                        id={`notes-icon-${item.key}`}
                        value={item.icon ?? ''}
                        onChange={(icon) => setIcon(item.key, icon)}
                        ariaLabel="Icono de la nota"
                        tooltip="Icono de la nota"
                        className="mt-1 h-auto!"
                      />
                    )}
                  />
                </KanbanColumnContent>
              </Kanban>
            </div>
          </FormSection>
        );
      }}
    </form.Subscribe>
  );
}
