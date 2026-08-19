import { describe, expect, it, vi } from 'vitest';

vi.mock('@/modules/auth/services/auth', () => ({
  auth: { api: { getSession: vi.fn() } },
}));

import { auth } from '@/modules/auth/services/auth';
import { resolveSessionRateLimitIdentity } from '@/shared/rate-limit/resolve-session-rate-limit-identity';

function request(headers: Record<string, string> = {}) {
  return new Request('http://x/api/things', { headers });
}

describe('resolveSessionRateLimitIdentity', () => {
  it('returns the session user id and the client ip when a session exists', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user_1' },
    } as never);

    const identity = await resolveSessionRateLimitIdentity(
      request({ 'x-forwarded-for': '1.2.3.4' }),
    );

    expect(identity).toEqual({ userId: 'user_1', ip: '1.2.3.4' });
  });

  it('falls back to a null userId when there is no session', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null);

    const identity = await resolveSessionRateLimitIdentity(request({ 'x-real-ip': '9.9.9.9' }));

    expect(identity).toEqual({ userId: null, ip: '9.9.9.9' });
  });
});
