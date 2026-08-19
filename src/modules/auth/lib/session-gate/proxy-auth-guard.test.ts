import { describe, expect, it } from 'vitest';

import {
  AUTH_DASHBOARD_PATH,
  AUTH_SIGN_IN_PATH,
  AUTH_SIGN_UP_PATH,
} from '@/modules/auth/constants/auth';
import { resolveProxyAuthGuard } from '@/modules/auth/lib/session-gate/proxy-auth-guard';

describe('resolveProxyAuthGuard', () => {
  it('redirects unauthenticated page requests to sign-in with callbackURL', () => {
    const decision = resolveProxyAuthGuard({
      pathname: '/dashboard',
      search: '?tab=overview',
      hasSessionCookie: false,
    });

    expect(decision).toEqual({
      type: 'redirect',
      location: `${AUTH_SIGN_IN_PATH}?callbackURL=${encodeURIComponent('/dashboard?tab=overview')}`,
    });
  });

  it('returns 401 for unauthenticated API requests', () => {
    expect(
      resolveProxyAuthGuard({
        pathname: '/api/pdf',
        search: '',
        hasSessionCookie: false,
      }),
    ).toEqual({ type: 'unauthorized' });
  });

  it('allows public allowlist without a session', () => {
    expect(
      resolveProxyAuthGuard({
        pathname: '/api/health',
        search: '',
        hasSessionCookie: false,
      }),
    ).toEqual({ type: 'next' });
  });

  it('redirects authenticated users away from auth pages', () => {
    expect(
      resolveProxyAuthGuard({
        pathname: AUTH_SIGN_IN_PATH,
        search: '',
        hasSessionCookie: true,
      }),
    ).toEqual({
      type: 'redirect',
      location: AUTH_DASHBOARD_PATH,
    });
  });

  it('uses a sanitized callbackURL when bouncing authenticated users', () => {
    expect(
      resolveProxyAuthGuard({
        pathname: AUTH_SIGN_IN_PATH,
        search: '?callbackURL=/preview',
        hasSessionCookie: true,
        callbackUrlParam: '/preview',
      }),
    ).toEqual({
      type: 'redirect',
      location: '/preview',
    });
  });

  it('ignores unsafe callbackURL when bouncing authenticated users', () => {
    expect(
      resolveProxyAuthGuard({
        pathname: AUTH_SIGN_UP_PATH,
        search: '?callbackURL=https://evil.com',
        hasSessionCookie: true,
        callbackUrlParam: 'https://evil.com',
      }),
    ).toEqual({
      type: 'redirect',
      location: AUTH_DASHBOARD_PATH,
    });
  });

  it('allows authenticated requests to protected routes', () => {
    expect(
      resolveProxyAuthGuard({
        pathname: '/',
        search: '',
        hasSessionCookie: true,
      }),
    ).toEqual({ type: 'next' });
  });
});
