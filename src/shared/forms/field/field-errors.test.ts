import { describe, expect, it } from 'vitest';

import { fieldHasError, toFieldErrors } from '@/shared/forms/field/field-errors';

describe('toFieldErrors', () => {
  it('maps string and standard-schema errors for FieldError', () => {
    expect(toFieldErrors(['Correo o usuario obligatorio', { message: 'Email inválido' }])).toEqual([
      { message: 'Correo o usuario obligatorio' },
      { message: 'Email inválido' },
    ]);
  });

  it('unwraps nested message objects from TanStack wrappers', () => {
    expect(toFieldErrors([{ message: { message: 'NIT inválido' } }])).toEqual([
      { message: 'NIT inválido' },
    ]);
  });

  it('drops opaque errors instead of inventing copy', () => {
    expect(toFieldErrors([{}, null, 12])).toEqual([]);
    expect(fieldHasError([{}])).toBe(false);
    expect(fieldHasError([{ message: 'X' }])).toBe(true);
  });

  it('returns empty list when there are no errors', () => {
    expect(toFieldErrors(undefined)).toEqual([]);
    expect(toFieldErrors([])).toEqual([]);
  });
});
