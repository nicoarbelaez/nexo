import { describe, expect, it } from 'vitest';

import { assertFileKindAllowed, extensionForMime } from '@/shared/storage/file/file-kinds';

describe('assertFileKindAllowed', () => {
  it('accepts png under size limit', () => {
    expect(
      assertFileKindAllowed({
        kind: 'image',
        contentType: 'image/png',
        size: 1024,
      }),
    ).toEqual({ ok: true });
  });

  it('rejects disallowed mime', () => {
    const result = assertFileKindAllowed({
      kind: 'image',
      contentType: 'application/pdf',
      size: 100,
    });
    expect(result.ok).toBe(false);
  });
});

describe('extensionForMime', () => {
  it('maps image mimes', () => {
    expect(extensionForMime('image/jpeg')).toBe('jpg');
    expect(extensionForMime('image/png')).toBe('png');
    expect(extensionForMime('image/webp')).toBe('webp');
    expect(extensionForMime('text/plain')).toBeNull();
  });
});
