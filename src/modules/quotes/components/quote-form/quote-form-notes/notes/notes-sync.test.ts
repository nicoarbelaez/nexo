import { beforeEach, describe, expect, it } from 'vitest';

import type { QuoteFormSection } from '@/modules/quotes/components/quote-form/quote-form-defaults';
import {
  MAX_NOTES_ITEMS,
  NOTES_SECTION_TITLE,
} from '@/modules/quotes/components/quote-form/quote-form-notes/notes/notes-item-keys';
import {
  notesItemsToSections,
  sectionsToNotesForm,
} from '@/modules/quotes/components/quote-form/quote-form-notes/notes/notes-sync';
import { resetSortableItemKeySeqForTests } from '@/shared/forms/sortable-item-list/sortable-item-key';

describe('sectionsToNotesForm', () => {
  beforeEach(() => {
    resetSortableItemKeySeqForTests();
  });

  it('maps the first notes-kind section items and appends a trailing composer', () => {
    const sections: QuoteFormSection[] = [
      { kind: 'feature_group', title: 'X', items: [{ text: 'Y' }] },
      {
        kind: 'notes',
        title: 'Notas',
        items: [
          { text: 'Entrega en 2 semanas', icon: 'calendar' },
          { text: 'Garantía incluida' },
        ],
      },
    ];

    const form = sectionsToNotesForm(sections);
    expect(form.title).toBe('Notas');
    const items = form.items;
    expect(items).toHaveLength(3);
    expect(items[0]).toMatchObject({ text: 'Entrega en 2 semanas', icon: 'calendar' });
    expect(items[1]).toMatchObject({ text: 'Garantía incluida' });
    expect(items[2]?.text).toBe('');
  });

  it('reads a custom notes title from the existing section', () => {
    const form = sectionsToNotesForm([
      {
        kind: 'notes',
        title: 'Condiciones',
        items: [{ text: 'Entrega' }],
      },
    ]);
    expect(form.title).toBe('Condiciones');
  });

  it('returns an empty title and a trailing composer when there is no notes-kind section', () => {
    const form = sectionsToNotesForm([
      { kind: 'feature_group', title: 'X', items: [{ text: 'Y' }] },
    ]);
    expect(form.title).toBe('');
    expect(form.items).toHaveLength(1);
    expect(form.items[0]?.text).toBe('');
  });
});

describe('notesItemsToSections', () => {
  beforeEach(() => {
    resetSortableItemKeySeqForTests();
  });

  it('round-trips items into a notes-kind section, dropping the trailing composer', () => {
    const existing: QuoteFormSection[] = [
      { kind: 'feature_group', title: 'X', items: [{ text: 'Y' }] },
    ];
    const items = [
      { key: 'a', text: 'Entrega en 2 semanas', icon: 'calendar' },
      { key: 'b', text: '' },
    ];

    const next = notesItemsToSections(items, existing, 'Notas');
    expect(next).toEqual([
      { kind: 'feature_group', title: 'X', items: [{ text: 'Y' }] },
      {
        kind: 'notes',
        title: NOTES_SECTION_TITLE,
        items: [{ text: 'Entrega en 2 semanas', icon: 'calendar' }],
      },
    ]);
  });

  it('preserves non-notes sections in their original order', () => {
    const existing: QuoteFormSection[] = [
      { kind: 'icon_list', title: 'Garantía', items: [{ text: '1 mes' }] },
      { kind: 'feature_group', title: 'X', items: [{ text: 'Y' }] },
      { kind: 'notes', title: 'Notas', items: [{ text: 'Old' }] },
    ];
    const next = notesItemsToSections(
      [{ key: 'a', text: 'New note' }],
      existing,
      'Notas',
    );
    expect(next.map((s) => s.kind)).toEqual([
      'icon_list',
      'feature_group',
      'notes',
    ]);
    expect(next[2]?.items).toEqual([{ text: 'New note', icon: undefined }]);
  });

  it('persists a custom notes title and keeps a blank title so Zod can require it', () => {
    const withTitle = notesItemsToSections(
      [{ key: 'a', text: 'New note' }],
      [],
      'Condiciones',
    );
    expect(withTitle[0]?.title).toBe('Condiciones');

    const blankTitle = notesItemsToSections(
      [{ key: 'a', text: 'New note' }],
      [],
      '   ',
    );
    expect(blankTitle[0]?.title).toBe('');
  });

  it('caps at MAX_NOTES_ITEMS', () => {
    const items = Array.from({ length: MAX_NOTES_ITEMS + 5 }, (_, i) => ({
      key: `k${i}`,
      text: `t${i}`,
    }));
    const next = notesItemsToSections(items, []);
    expect(next[0]?.items).toHaveLength(MAX_NOTES_ITEMS);
  });

  it('omits the notes section entirely when the list is empty (all blank)', () => {
    const next = notesItemsToSections([{ key: 'a', text: '   ' }], []);
    expect(next.some((s) => s.kind === 'notes')).toBe(false);
  });
});
