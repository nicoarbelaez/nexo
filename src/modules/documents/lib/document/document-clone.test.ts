import { describe, expect, it } from 'vitest';

import { duplicateDocument } from '@/modules/documents/lib/document/document-clone';
import { toDocumentDto } from '@/modules/documents/mappers/document-mapper';
import { buildDoc } from '@/modules/documents/services/document/document-service.fixtures';
import type { CreateDocumentInput } from '@/modules/documents/schemas/document/document';

describe('duplicateDocument', () => {
  it('preserves a notes-kind section with the same items (icon/text/position)', async () => {
    const source = buildDoc({
      sections: [
        {
          id: 'sec_notes_1',
          documentId: 'doc_1',
          position: 0,
          kind: 'notes',
          title: 'Notas',
          items: [{ id: 'item_1', sectionId: 'sec_notes_1', position: 0, icon: null, text: 'Entrega en 2 semanas' }],
        } as never,
      ],
    });

    let captured: CreateDocumentInput | undefined;
    await duplicateDocument({
      ownerUserId: 'user_1',
      source,
      create: (_owner, input) => {
        captured = input;
        return Promise.resolve(toDocumentDto(buildDoc()));
      },
    });

    expect(captured?.sections).toEqual([
      { kind: 'notes', title: 'Notas', items: [{ icon: undefined, text: 'Entrega en 2 semanas' }] },
    ]);
  });
});
