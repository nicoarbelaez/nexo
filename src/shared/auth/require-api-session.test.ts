import { describe, expect, it, vi } from 'vitest';

vi.mock('next/headers', () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

vi.mock('@/modules/auth/services/auth', () => ({
  auth: { api: { getSession: vi.fn() } },
}));

import { auth } from '@/modules/auth/services/auth';
import { requireApiSession } from '@/shared/auth/require-api-session';

describe('requireApiSession', () => {
  it('returns the session when a user id is present', async () => {
    const session = { user: { id: 'user_1' } };
    vi.mocked(auth.api.getSession).mockResolvedValue(session as never);

    await expect(requireApiSession()).resolves.toBe(session);
  });

  it('returns null when there is no session', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null);

    await expect(requireApiSession()).resolves.toBeNull();
  });

  it('returns null when the session has no user id', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({ user: {} } as never);

    await expect(requireApiSession()).resolves.toBeNull();
  });
});
