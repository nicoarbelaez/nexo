import { describe, expect, it } from 'vitest';

import { computeDianCheckDigit } from '@/modules/clients/lib/tax-id/dian-check-digit';

describe('computeDianCheckDigit', () => {
  it('matches known DIAN examples', () => {
    expect(computeDianCheckDigit('900373115')).toBe(3);
    expect(computeDianCheckDigit('900123456')).toBe(8);
    expect(computeDianCheckDigit('800197268')).toBe(4);
  });

  it('is stable for a given base', () => {
    expect(computeDianCheckDigit('900123456')).toBeTypeOf('number');
    expect(computeDianCheckDigit('900123456')).toBeGreaterThanOrEqual(0);
    expect(computeDianCheckDigit('900123456')).toBeLessThanOrEqual(9);
  });
});
