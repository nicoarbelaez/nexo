import { describe, expect, it } from 'vitest';

import { sanitizeCallbackUrl } from '@/modules/auth/lib/callback-url/sanitize-callback-url';

describe('sanitizeCallbackUrl', () => {
  it('accepts relative paths with query strings', () => {
    expect(sanitizeCallbackUrl('/dashboard')).toBe('/dashboard');
    expect(sanitizeCallbackUrl('/preview?doc=quote')).toBe('/preview?doc=quote');
  });

  it('returns null for empty or missing values', () => {
    expect(sanitizeCallbackUrl(null)).toBeNull();
    expect(sanitizeCallbackUrl(undefined)).toBeNull();
    expect(sanitizeCallbackUrl('')).toBeNull();
    expect(sanitizeCallbackUrl('   ')).toBeNull();
  });

  it('rejects open-redirect patterns', () => {
    expect(sanitizeCallbackUrl('//evil.com')).toBeNull();
    expect(sanitizeCallbackUrl('https://evil.com')).toBeNull();
    expect(sanitizeCallbackUrl('http://evil.com/path')).toBeNull();
    expect(sanitizeCallbackUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeCallbackUrl('data:text/html,hi')).toBeNull();
    expect(sanitizeCallbackUrl('/\\evil.com')).toBeNull();
    expect(sanitizeCallbackUrl('dashboard')).toBeNull();
  });
});
