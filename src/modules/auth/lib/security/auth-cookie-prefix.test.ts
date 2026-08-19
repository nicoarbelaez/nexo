import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import path from 'node:path';

import { AUTH_COOKIE_PREFIX } from '@/modules/auth/constants/auth';
import { getSessionCookie } from 'better-auth/cookies';

describe('auth cookie prefix', () => {
  it('reads the nexo-prefixed session cookie', () => {
    const request = new Request('http://localhost:3000/dashboard', {
      headers: {
        cookie: `${AUTH_COOKIE_PREFIX}.session_token=test-token`,
      },
    });

    expect(getSessionCookie(request, { cookiePrefix: AUTH_COOKIE_PREFIX })).toBe('test-token');
  });

  it('misses the session cookie when the prefix does not match', () => {
    const request = new Request('http://localhost:3000/dashboard', {
      headers: {
        cookie: `${AUTH_COOKIE_PREFIX}.session_token=test-token`,
      },
    });

    expect(getSessionCookie(request, { cookiePrefix: 'better-auth' })).toBeNull();
  });
});

describe('auth route consolidation', () => {
  it('serves sign-in and sign-up only from the (auth) group', () => {
    const appRoot = path.join(process.cwd(), 'src', 'app');

    expect(existsSync(path.join(appRoot, '(auth)', 'sign-in', 'page.tsx'))).toBe(true);
    expect(existsSync(path.join(appRoot, '(auth)', 'sign-up', 'page.tsx'))).toBe(true);
    expect(existsSync(path.join(appRoot, 'sign-in', 'page.tsx'))).toBe(false);
    expect(existsSync(path.join(appRoot, 'sign-up', 'page.tsx'))).toBe(false);
  });
});
