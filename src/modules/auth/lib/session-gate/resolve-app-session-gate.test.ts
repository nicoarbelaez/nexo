import { describe, expect, it } from 'vitest';

import { AUTH_SIGN_IN_PATH } from '@/modules/auth/constants/auth';
import { resolveAppSessionGate } from '@/modules/auth/lib/session-gate/resolve-app-session-gate';

describe('resolveAppSessionGate', () => {
  it('redirects stale or missing sessions to sign-in', () => {
    expect(resolveAppSessionGate(null)).toEqual({
      type: 'redirect',
      location: AUTH_SIGN_IN_PATH,
    });
  });

  it('allows authenticated sessions through the app layout', () => {
    expect(resolveAppSessionGate({ user: { id: '1' } })).toEqual({
      type: 'next',
    });
  });
});
