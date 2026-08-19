import { describe, expect, it } from 'vitest';

import { toDocumentDto } from '@/modules/documents/mappers/document-mapper';
import { buildDoc } from '@/modules/documents/services/document/document-service.fixtures';

describe('toDocumentDto', () => {
  it('does not expose a notes scalar field', () => {
    const dto = toDocumentDto(buildDoc());
    expect(dto).not.toHaveProperty('notes');
  });
});
