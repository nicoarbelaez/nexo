import { describe, expect, it } from 'vitest';

import { createColombianTaxIdFormatter } from '@/modules/clients/lib/tax-id/tax-id-input-formatter';

describe('createColombianTaxIdFormatter', () => {
  it('formats NIT with thousands separators and trailing DV', () => {
    const formatter = createColombianTaxIdFormatter({ withCheckDigit: true });
    expect(formatter.format('9001234568')).toBe('900.123.456-8');
    expect(formatter.removeFormatting('900.123.456-8')).toBe('9001234568');
  });

  it('formats CC without check digit hyphen', () => {
    const formatter = createColombianTaxIdFormatter({ withCheckDigit: false });
    expect(formatter.format('900123456')).toBe('900.123.456');
    expect(formatter.removeFormatting('900.123.456')).toBe('900123456');
  });

  it('rejects non-digits via removeFormatting (dots/spaces/hyphen stripped)', () => {
    const formatter = createColombianTaxIdFormatter({ withCheckDigit: true });
    expect(formatter.removeFormatting('abc900.123-8xyz')).toBe('9001238');
  });

  it('caps digits at 15', () => {
    const formatter = createColombianTaxIdFormatter({ withCheckDigit: false });
    expect(formatter.removeFormatting('12345678901234567890')).toBe(
      '123456789012345',
    );
  });
});
