import { describe, expect, it } from 'vitest';

import { signInSchema } from '@/modules/auth/schemas/sign/sign-in';
import { signUpSchema } from '@/modules/auth/schemas/sign/sign-up';

describe('auth schemas', () => {
  it('rejects empty sign-in credentials', () => {
    const result = signInSchema.safeParse({ identifier: '', password: '' });
    expect(result.success).toBe(false);
  });

  it('accepts sign-in with email identifier', () => {
    const result = signInSchema.safeParse({
      identifier: 'user@nexo.dev',
      password: 'secret',
    });
    expect(result.success).toBe(true);
  });

  it('accepts sign-in with username identifier', () => {
    const result = signInSchema.safeParse({
      identifier: 'ada_lovelace',
      password: 'secret',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid email identifier', () => {
    const result = signInSchema.safeParse({
      identifier: 'not-an-email@',
      password: 'secret',
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid username identifier', () => {
    const result = signInSchema.safeParse({
      identifier: 'ab',
      password: 'secret',
    });
    expect(result.success).toBe(false);
  });

  it('rejects weak sign-up passwords', () => {
    const result = signUpSchema.safeParse({
      name: 'Ada',
      username: 'ada',
      email: 'ada@nexo.dev',
      password: 'short',
      confirmPassword: 'short',
      terms: true,
    });
    expect(result.success).toBe(false);
  });

  it('rejects passwords that miss strength requirements', () => {
    const result = signUpSchema.safeParse({
      name: 'Ada Lovelace',
      username: 'ada_lovelace',
      email: 'ada@nexo.dev',
      password: 'longenough',
      confirmPassword: 'longenough',
      terms: true,
    });
    expect(result.success).toBe(false);
  });

  it('rejects mismatched confirmation passwords', () => {
    const result = signUpSchema.safeParse({
      name: 'Ada Lovelace',
      username: 'ada_lovelace',
      email: 'ada@nexo.dev',
      password: 'Abcdef1!',
      confirmPassword: 'Abcdef2!',
      terms: true,
    });
    expect(result.success).toBe(false);
  });

  it('rejects unsigned terms', () => {
    const result = signUpSchema.safeParse({
      name: 'Ada Lovelace',
      username: 'ada_lovelace',
      email: 'ada@nexo.dev',
      password: 'Abcdef1!',
      confirmPassword: 'Abcdef1!',
      terms: false,
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid usernames on sign-up', () => {
    const result = signUpSchema.safeParse({
      name: 'Ada Lovelace',
      username: 'ada-lovelace',
      email: 'ada@nexo.dev',
      password: 'Abcdef1!',
      confirmPassword: 'Abcdef1!',
      terms: true,
    });
    expect(result.success).toBe(false);
  });

  it('accepts valid sign-up payload with username', () => {
    const result = signUpSchema.safeParse({
      name: 'Ada Lovelace',
      username: 'ada_lovelace',
      email: 'ada@nexo.dev',
      password: 'Abcdef1!',
      confirmPassword: 'Abcdef1!',
      terms: true,
    });
    expect(result.success).toBe(true);
  });
});
