import { describe, expect, it } from 'vitest';

import { AUTH_DASHBOARD_PATH, AUTH_SIGN_IN_PATH } from '@/modules/auth/constants/auth';
import {
  buildAuthHref,
  resolveAuthCallbackUrl,
} from '@/modules/auth/lib/callback-url/resolve-auth-callback-url';

describe('resolveAuthCallbackUrl', () => {
  it('falls back to the dashboard when missing or unsafe', () => {
    expect(resolveAuthCallbackUrl(undefined)).toBe(AUTH_DASHBOARD_PATH);
    expect(resolveAuthCallbackUrl('https://evil.com')).toBe(AUTH_DASHBOARD_PATH);
  });

  it('keeps safe relative callbacks', () => {
    expect(resolveAuthCallbackUrl('/preview?x=1')).toBe('/preview?x=1');
  });
});

describe('buildAuthHref', () => {
  it('omits default dashboard callback from auth links', () => {
    expect(buildAuthHref(AUTH_SIGN_IN_PATH, AUTH_DASHBOARD_PATH)).toBe(AUTH_SIGN_IN_PATH);
  });

  it('preserves non-default callbacks on auth links', () => {
    expect(buildAuthHref(AUTH_SIGN_IN_PATH, '/preview')).toBe(
      `${AUTH_SIGN_IN_PATH}?callbackURL=${encodeURIComponent('/preview')}`,
    );
  });
});
