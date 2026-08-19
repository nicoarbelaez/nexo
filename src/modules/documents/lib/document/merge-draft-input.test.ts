import { describe, expect, it } from 'vitest';

import { mergeDraftInput } from '@/modules/documents/lib/document/merge-draft-input';
import { buildDoc } from '@/modules/documents/services/document/document-service.fixtures';

describe('mergeDraftInput', () => {
  it('preserves an existing notes-kind section unchanged when the draft update does not touch it', () => {
    const existing = buildDoc({
      sections: [
        {
          id: 'sec_notes_1',
          documentId: 'doc_1',
          position: 0,
          kind: 'notes',
          title: 'Notas',
          items: [
            {
              id: 'item_1',
              sectionId: 'sec_notes_1',
              position: 0,
              icon: null,
              text: 'Entrega en 2 semanas',
            },
          ],
        } as never,
      ],
    });

    const merged = mergeDraftInput(existing, { title: 'Nuevo título' });

    expect(merged.sections).toEqual([
      {
        kind: 'notes',
        title: 'Notas',
        items: [{ icon: undefined, text: 'Entrega en 2 semanas' }],
      },
    ]);
    expect(merged.title).toBe('Nuevo título');
  });
});
