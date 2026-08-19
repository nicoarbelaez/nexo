// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { CurrencyInput } from '@/shared/forms/currency-input';
import { getCurrencyPolicy, toMajorUnits, toMinorUnits } from '@/shared/money/format-money';

afterEach(() => {
  cleanup();
});

/**
 * Mirrors CurrencyInput's controlled value contract without mounting React.
 * Keeps the input ↔ storage mapping regression-safe.
 */
function currencyInputRoundTrip(amountMinor: number, currency: 'COP' | 'USD'): number {
  const major = toMajorUnits(amountMinor, currency);
  return toMinorUnits(major, currency);
}

describe('CurrencyInput value contract', () => {
  it('round-trips COP pesos through major display units', () => {
    expect(currencyInputRoundTrip(1_428_000, 'COP')).toBe(1_428_000);
  });

  it('round-trips USD cents through dollar display units', () => {
    expect(currencyInputRoundTrip(1_999, 'USD')).toBe(1_999);
  });

  it('exposes NumericFormat separators from currency policy', () => {
    expect(getCurrencyPolicy('COP')).toMatchObject({
      thousandSeparator: '.',
      decimalSeparator: ',',
      fractionDigits: 0,
      prefix: '$ ',
    });
    expect(getCurrencyPolicy('USD')).toMatchObject({
      thousandSeparator: ',',
      decimalSeparator: '.',
      fractionDigits: 2,
      prefix: '$',
    });
  });

  it('aligns the input text to the right (money reads right-aligned)', () => {
    render(<CurrencyInput value={0} aria-label="Monto" onValueChange={() => {}} />);
    expect(screen.getByLabelText('Monto').className).toMatch(/text-right/);
  });
});
