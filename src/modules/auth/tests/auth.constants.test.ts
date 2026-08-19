import { describe, expect, it } from 'vitest';

import {
  AUTH_APP_NAME,
  AUTH_COOKIE_PREFIX,
  AUTH_DASHBOARD_PATH,
  AUTH_PUBLIC_PATHS,
  AUTH_SIGN_IN_PATH,
  AUTH_SIGN_UP_PATH,
} from '@/modules/auth/constants/auth';

describe('auth constants', () => {
  it('exposes stable mobile-first auth routes', () => {
    expect(AUTH_APP_NAME).toBe('Nexo');
    expect(AUTH_SIGN_IN_PATH).toBe('/sign-in');
    expect(AUTH_SIGN_UP_PATH).toBe('/sign-up');
    expect(AUTH_DASHBOARD_PATH).toBe('/dashboard');
  });

  it('exposes production cookie prefix and public allowlist', () => {
    expect(AUTH_COOKIE_PREFIX).toBe('nexo');
    expect(AUTH_PUBLIC_PATHS).toEqual(['/sign-in', '/sign-up', '/api/auth', '/api/health']);
  });
});
