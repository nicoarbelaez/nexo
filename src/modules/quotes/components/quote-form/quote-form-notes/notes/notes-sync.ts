import type { QuoteFormSection } from '@/modules/quotes/components/quote-form/quote-form-defaults';
import {
  MAX_NOTES_ITEM_CHARS,
  MAX_NOTES_ITEMS,
  type NotesItemForm,
} from '@/modules/quotes/components/quote-form/quote-form-notes/notes/notes-item-keys';
import {
  ensureTrailingEmptyItem,
  sanitizeItemText,
} from '@/shared/forms/sortable-item-list/sortable-item-ops';

export type NotesFormState = {
  title: string;
  items: NotesItemForm[];
};

export function notesSectionSubmitIndex(
  sections: QuoteFormSection[],
): number | null {
  const index = sections.findIndex((section) => section.kind === 'notes');
  return index >= 0 ? index : null;
}

export function sectionsToNotesForm(
  sections: QuoteFormSection[],
): NotesFormState {
  const section = sections.find((entry) => entry.kind === 'notes');
  const items: NotesItemForm[] = (section?.items ?? []).map((item, index) => ({
    key: `notes-item-${index + 1}`,
    text: sanitizeItemText(item.text, MAX_NOTES_ITEM_CHARS),
    icon: item.icon,
  }));
  return {
    title: section?.title ?? '',
    items: ensureTrailingEmptyItem(items, MAX_NOTES_ITEMS, 'notes-item'),
  };
}

export function notesItemsToSections(
  items: NotesItemForm[],
  existingSections: QuoteFormSection[],
  title = '',
): QuoteFormSection[] {
  const filled = items
    .map((item) => ({
      text: sanitizeItemText(item.text, MAX_NOTES_ITEM_CHARS).trim(),
      icon: item.icon,
    }))
    .filter((item) => item.text.length > 0)
    .slice(0, MAX_NOTES_ITEMS);

  const withoutNotes = existingSections.filter(
    (section) => section.kind !== 'notes',
  );

  if (filled.length === 0) return withoutNotes;

  return [
    ...withoutNotes,
    {
      kind: 'notes' as const,
      title: title.trim(),
      items: filled,
    },
  ];
}

export function notesFormToSections(
  state: NotesFormState,
  existingSections: QuoteFormSection[],
): QuoteFormSection[] {
  return notesItemsToSections(state.items, existingSections, state.title);
}
