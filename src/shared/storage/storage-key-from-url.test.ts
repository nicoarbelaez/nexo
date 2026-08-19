import { describe, expect, it } from 'vitest';

import { storageKeyFromPublicUrl } from '@/shared/storage/storage-key-from-url';

describe('storageKeyFromPublicUrl', () => {
  it('strips the public /storage/ prefix', () => {
    expect(storageKeyFromPublicUrl('/storage/clients/u1/c1/logo.png')).toBe(
      'clients/u1/c1/logo.png',
    );
  });

  it('returns null for unrelated urls', () => {
    expect(storageKeyFromPublicUrl('https://cdn.example/logo.png')).toBeNull();
  });
});
