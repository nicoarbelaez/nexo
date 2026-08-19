import { describe, expect, it } from 'vitest';

import {
  isEmailIdentifier,
  isValidUsernameFormat,
  normalizeUsername,
} from '@/modules/auth/lib/username/username';

describe('username helpers', () => {
  it('accepts valid usernames matching Better Auth defaults', () => {
    expect(isValidUsernameFormat('ada')).toBe(true);
    expect(isValidUsernameFormat('ada_lovelace')).toBe(true);
    expect(isValidUsernameFormat('ada.l')).toBe(true);
  });

  it('rejects usernames that are too short, too long, or invalid chars', () => {
    expect(isValidUsernameFormat('ab')).toBe(false);
    expect(isValidUsernameFormat('a'.repeat(31))).toBe(false);
    expect(isValidUsernameFormat('ada-lovelace')).toBe(false);
    expect(isValidUsernameFormat('ada lovelace')).toBe(false);
  });

  it('normalizes usernames to lowercase', () => {
    expect(normalizeUsername('Ada_Lovelace')).toBe('ada_lovelace');
  });

  it('detects email identifiers by @', () => {
    expect(isEmailIdentifier('ada@nexo.dev')).toBe(true);
    expect(isEmailIdentifier('ada_lovelace')).toBe(false);
  });
});
