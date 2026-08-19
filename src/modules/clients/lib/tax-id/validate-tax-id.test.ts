import { describe, expect, it } from 'vitest';

import { validateTaxId } from '@/modules/clients/lib/tax-id/validate-tax-id';

describe('validateTaxId', () => {
  it('accepts valid NIT with correct DV', () => {
    const result = validateTaxId({
      type: 'nit',
      raw: '900.123.456-8',
    });
    expect(result).toEqual({
      ok: true,
      type: 'nit',
      number: '900123456',
      dv: '8',
    });
  });

  it('rejects NIT with wrong DV', () => {
    const result = validateTaxId({ type: 'nit', raw: '900123456-0' });
    expect(result.ok).toBe(false);
  });

  it('accepts CC digits without DV', () => {
    const result = validateTaxId({ type: 'cc', raw: '900.123.456' });
    expect(result).toEqual({
      ok: true,
      type: 'cc',
      number: '900123456',
      dv: null,
    });
  });

  it('rejects empty CE/other', () => {
    expect(validateTaxId({ type: 'ce', raw: '---' }).ok).toBe(false);
    expect(validateTaxId({ type: 'other', raw: '' }).ok).toBe(false);
  });
});
