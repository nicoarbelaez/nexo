import { describe, expect, it } from 'vitest';

import { resolveRateLimitIdentityKey } from '@/shared/rate-limit/with-rate-limit';

describe('resolveRateLimitIdentityKey', () => {
  it('prefers user id over ip', () => {
    expect(resolveRateLimitIdentityKey({ userId: 'u1', ip: '1.1.1.1' })).toBe('user:u1');
  });

  it('falls back to ip then unknown', () => {
    expect(resolveRateLimitIdentityKey({ ip: '2.2.2.2' })).toBe('ip:2.2.2.2');
    expect(resolveRateLimitIdentityKey({})).toBe('ip:unknown');
  });
});
