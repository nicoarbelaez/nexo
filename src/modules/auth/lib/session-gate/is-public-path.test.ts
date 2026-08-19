import { describe, expect, it } from 'vitest';

import {
  isApiPath,
  isAuthPagePath,
  isPublicPath,
} from '@/modules/auth/lib/session-gate/is-public-path';

describe('isPublicPath', () => {
  it('allows the auth allowlist', () => {
    expect(isPublicPath('/sign-in')).toBe(true);
    expect(isPublicPath('/sign-up')).toBe(true);
    expect(isPublicPath('/api/auth/ok')).toBe(true);
    expect(isPublicPath('/api/auth/sign-in/email')).toBe(true);
    expect(isPublicPath('/api/health')).toBe(true);
  });

  it('denies protected app and API routes', () => {
    expect(isPublicPath('/')).toBe(false);
    expect(isPublicPath('/preview')).toBe(false);
    expect(isPublicPath('/dashboard')).toBe(false);
    expect(isPublicPath('/api/pdf')).toBe(false);
  });
});

describe('isApiPath', () => {
  it('detects API routes', () => {
    expect(isApiPath('/api/pdf')).toBe(true);
    expect(isApiPath('/dashboard')).toBe(false);
  });
});

describe('isAuthPagePath', () => {
  it('detects sign-in and sign-up pages', () => {
    expect(isAuthPagePath('/sign-in')).toBe(true);
    expect(isAuthPagePath('/sign-up')).toBe(true);
    expect(isAuthPagePath('/dashboard')).toBe(false);
  });
});
