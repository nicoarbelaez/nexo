import { afterEach, describe, expect, it } from 'vitest';

import { AUTH_COOKIE_PREFIX } from '@/modules/auth/constants/auth';
import {
  authSecurityOptions,
  resolveTrustedOrigins,
} from '@/modules/auth/lib/security/auth-security-options';
import { env } from '@/shared/config/env';

describe('authSecurityOptions', () => {
  it('uses nexo cookie prefix and keeps CSRF enabled', () => {
    expect(authSecurityOptions.cookiePrefix).toBe(AUTH_COOKIE_PREFIX);
    expect(authSecurityOptions.cookiePrefix).toBe('nexo');
    expect(authSecurityOptions.disableCSRFCheck).toBe(false);
  });

  it('stores rate limits in Redis secondary storage with stricter auth rules', () => {
    expect(authSecurityOptions.rateLimit.storage).toBe('secondary-storage');
    expect(authSecurityOptions.rateLimit.enabled).toBe(true);
    expect(authSecurityOptions.rateLimit.customRules['/sign-in/email']).toEqual({
      window: 60,
      max: 5,
    });
    expect(authSecurityOptions.rateLimit.customRules['/sign-in/username']).toEqual({
      window: 60,
      max: 5,
    });
    expect(authSecurityOptions.rateLimit.customRules['/sign-up/email']).toEqual({
      window: 60,
      max: 3,
    });
    expect(authSecurityOptions.rateLimit.customRules['/is-username-available']).toEqual({
      window: 60,
      max: 20,
    });
  });

  it('keeps sessions in the database when secondary storage is enabled', () => {
    expect(authSecurityOptions.session.storeSessionInDatabase).toBe(true);
  });
});

describe('resolveTrustedOrigins', () => {
  const original = process.env.BETTER_AUTH_TRUSTED_ORIGINS;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.BETTER_AUTH_TRUSTED_ORIGINS;
    } else {
      process.env.BETTER_AUTH_TRUSTED_ORIGINS = original;
    }
  });

  it('defaults to the Better Auth app URL', () => {
    delete process.env.BETTER_AUTH_TRUSTED_ORIGINS;
    expect(resolveTrustedOrigins(undefined)).toEqual([env.betterAuthUrl]);
  });

  it('parses comma-separated trusted origins from env', () => {
    expect(resolveTrustedOrigins('https://app.example.com, https://admin.example.com')).toEqual([
      'https://app.example.com',
      'https://admin.example.com',
    ]);
  });
});
