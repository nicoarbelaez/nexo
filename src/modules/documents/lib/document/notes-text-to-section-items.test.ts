import { describe, expect, it } from 'vitest';

import { notesTextToSectionItems } from '@/modules/documents/lib/document/notes-text-to-section-items';

describe('notesTextToSectionItems', () => {
  it('trims and wraps non-empty text into a single item with no icon', () => {
    expect(notesTextToSectionItems('  Hola mundo  ')).toEqual([
      { icon: null, text: 'Hola mundo' },
    ]);
  });

  it('produces no items for null', () => {
    expect(notesTextToSectionItems(null)).toEqual([]);
  });

  it('produces no items for an empty/blank string', () => {
    expect(notesTextToSectionItems('')).toEqual([]);
    expect(notesTextToSectionItems('   ')).toEqual([]);
  });
});
