import { describe, expect, it } from 'vitest';

import {
  DocumentSectionInputSchema,
  DocumentSectionKindSchema,
  NOTES_TITLE_REQUIRED,
} from '@/modules/documents/schemas/document/document-section';

describe('DocumentSectionKindSchema', () => {
  it('accepts the notes kind', () => {
    expect(DocumentSectionKindSchema.safeParse('notes').success).toBe(true);
  });
});

describe('DocumentSectionInputSchema', () => {
  it('rejects a section without title or items', () => {
    expect(
      DocumentSectionInputSchema.safeParse({
        kind: 'icon_list',
        title: '',
        items: [{ text: 'Hosting' }],
      }).success,
    ).toBe(false);

    expect(
      DocumentSectionInputSchema.safeParse({
        kind: 'icon_list',
        title: 'Incluye',
        items: [],
      }).success,
    ).toBe(false);
  });

  it('rejects blank item text', () => {
    expect(
      DocumentSectionInputSchema.safeParse({
        kind: 'icon_list',
        title: 'Incluye',
        items: [{ text: '   ' }],
      }).success,
    ).toBe(false);
  });

  it('rejects notes with items but a blank title', () => {
    const result = DocumentSectionInputSchema.safeParse({
      kind: 'notes',
      title: '   ',
      items: [{ text: 'Entrega en 2 semanas' }],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some(
          (issue) =>
            issue.path.includes('title') && issue.message === NOTES_TITLE_REQUIRED,
        ),
      ).toBe(true);
    }
  });

  it('accepts a valid section', () => {
    expect(
      DocumentSectionInputSchema.safeParse({
        kind: 'icon_list',
        title: 'Incluye',
        items: [{ text: 'Hosting' }],
      }).success,
    ).toBe(true);
  });
});
