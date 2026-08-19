import { describe, expect, it } from 'vitest';

import { validateUploadFile } from '@/hooks/file-upload/validate-upload-file';

describe('validateUploadFile', () => {
  it('rejects files over the size limit', () => {
    const file = { name: 'foto.png', size: 3, type: 'image/png' };
    expect(validateUploadFile(file, '*', 2)).toContain('supera el máximo');
  });

  it('rejects disallowed mime types', () => {
    const file = { name: 'doc.pdf', size: 10, type: 'application/pdf' };
    expect(validateUploadFile(file, 'image/*', 100)).toContain(
      'no es un tipo de archivo permitido',
    );
  });

  it('accepts matching mime and size', () => {
    const file = { name: 'foto.png', size: 10, type: 'image/png' };
    expect(validateUploadFile(file, 'image/*', 100)).toBeNull();
  });
});
