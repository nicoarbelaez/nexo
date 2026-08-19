import { describe, expect, it } from 'vitest';

import {
  checkPasswordStrength,
  getPasswordStrengthBarClass,
  getPasswordStrengthLabel,
  getPasswordStrengthScore,
  isPasswordStrong,
  PASSWORD_REQUIREMENT_COUNT,
} from '@/shared/forms/password/password-strength';

describe('password strength', () => {
  it('scores empty password as zero unmet requirements', () => {
    expect(getPasswordStrengthScore('')).toBe(0);
    expect(isPasswordStrong('')).toBe(false);
    expect(getPasswordStrengthLabel(0)).toBe('Escribe una contraseña');
    expect(getPasswordStrengthBarClass(0)).toBe('bg-border');
  });

  it('reports each requirement independently', () => {
    const result = checkPasswordStrength('Abcdef1!');
    expect(result).toHaveLength(PASSWORD_REQUIREMENT_COUNT);
    expect(result.every((item) => item.met)).toBe(true);
    expect(isPasswordStrong('Abcdef1!')).toBe(true);
  });

  it('rejects passwords missing a requirement', () => {
    expect(isPasswordStrong('abcdefgh')).toBe(false);
    expect(isPasswordStrong('ABCDEFG1')).toBe(false);
    expect(isPasswordStrong('Abcdefgh')).toBe(false);
    expect(getPasswordStrengthScore('Ab1!')).toBeLessThan(PASSWORD_REQUIREMENT_COUNT);
  });

  it('maps score to token classes and labels', () => {
    expect(getPasswordStrengthBarClass(1)).toBe('bg-destructive');
    expect(getPasswordStrengthBarClass(5)).toBe('bg-primary');
    expect(getPasswordStrengthLabel(2)).toBe('Seguridad débil');
    expect(getPasswordStrengthLabel(5)).toBe('Seguridad fuerte');
  });
});
