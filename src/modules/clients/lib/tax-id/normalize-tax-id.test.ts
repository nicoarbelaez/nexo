import { describe, expect, it } from 'vitest';

import {
  formatTaxIdDisplay,
  normalizeTaxIdInput,
  parseTaxIdParts,
} from '@/modules/clients/lib/tax-id/normalize-tax-id';

describe('normalizeTaxIdInput', () => {
  it('strips dots, spaces and hyphens', () => {
    expect(normalizeTaxIdInput('900.123.456-8')).toBe('9001234568');
    expect(normalizeTaxIdInput(' 900.373.115 - 3 ')).toBe('9003731153');
  });
});

describe('parseTaxIdParts', () => {
  it('splits NIT base and DV when hyphen present', () => {
    expect(parseTaxIdParts('900.123.456-8')).toEqual({
      number: '900123456',
      dv: '8',
    });
  });

  it('treats last digit as DV when type is nit and no hyphen', () => {
    expect(parseTaxIdParts('9001234568', { assumeTrailingDv: true })).toEqual({
      number: '900123456',
      dv: '8',
    });
  });
});

describe('formatTaxIdDisplay', () => {
  it('formats with thousands separators and DV', () => {
    expect(formatTaxIdDisplay('900123456', '8')).toBe('900.123.456-8');
  });

  it('formats CC without DV', () => {
    expect(formatTaxIdDisplay('900123456')).toBe('900.123.456');
  });
});
