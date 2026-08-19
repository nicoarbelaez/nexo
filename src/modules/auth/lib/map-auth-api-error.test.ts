import { describe, expect, it } from 'vitest';

import { mapAuthApiError } from '@/modules/auth/lib/map-auth-api-error';

describe('mapAuthApiError', () => {
  it('maps INVALID_EMAIL_OR_PASSWORD to Spanish', () => {
    expect(
      mapAuthApiError({
        code: 'INVALID_EMAIL_OR_PASSWORD',
        message: 'Invalid email or password',
      }),
    ).toBe('Correo o contraseña incorrectos');
  });

  it('maps INVALID_USERNAME_OR_PASSWORD to Spanish', () => {
    expect(
      mapAuthApiError({
        code: 'INVALID_USERNAME_OR_PASSWORD',
        message: 'Invalid username or password',
      }),
    ).toBe('Usuario o contraseña incorrectos');
  });

  it('maps USERNAME_IS_ALREADY_TAKEN to Spanish', () => {
    expect(
      mapAuthApiError({
        code: 'USERNAME_IS_ALREADY_TAKEN',
        message: 'Username is already taken. Please try another.',
      }),
    ).toBe('Ese usuario ya está en uso. Prueba otro.');
  });

  it('falls back by English message when code is missing', () => {
    expect(
      mapAuthApiError({
        message: 'Invalid email or password',
      }),
    ).toBe('Correo o contraseña incorrectos');
  });

  it('uses the provided Spanish fallback for unknown errors', () => {
    expect(
      mapAuthApiError({ message: 'Something obscure happened' }, 'No se pudo iniciar sesión'),
    ).toBe('No se pudo iniciar sesión');
  });

  it('handles nullish errors with fallback', () => {
    expect(mapAuthApiError(null, 'No se pudo crear la cuenta')).toBe('No se pudo crear la cuenta');
  });
});
