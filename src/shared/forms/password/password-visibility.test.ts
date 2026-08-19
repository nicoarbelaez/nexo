import { describe, expect, it } from 'vitest';

import {
  passwordInputType,
  passwordToggleLabel,
  shouldShowPasswordToggle,
} from '@/shared/forms/password/password-visibility';

describe('password visibility helpers', () => {
  it('shows toggle only for password type when enabled', () => {
    expect(shouldShowPasswordToggle('password', true)).toBe(true);
    expect(shouldShowPasswordToggle('password', false)).toBe(false);
    expect(shouldShowPasswordToggle('text', true)).toBe(false);
    expect(shouldShowPasswordToggle(undefined, true)).toBe(false);
  });

  it('maps visibility to input type and aria label', () => {
    expect(passwordInputType(false)).toBe('password');
    expect(passwordInputType(true)).toBe('text');
    expect(passwordToggleLabel(false)).toBe('Mostrar contraseña');
    expect(passwordToggleLabel(true)).toBe('Ocultar contraseña');
  });
});
