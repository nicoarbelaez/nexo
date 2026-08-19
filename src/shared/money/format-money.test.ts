import { describe, expect, it } from 'vitest';

import {
  formatMoney,
  formatMoneyFromWire,
  getCurrencyPolicy,
  parseMoneyInput,
  toMajorUnits,
  toMinorUnits,
} from '@/shared/money/format-money';

describe('getCurrencyPolicy', () => {
  it('defines COP as peso major units with 0 fraction digits', () => {
    expect(getCurrencyPolicy('COP')).toMatchObject({
      code: 'COP',
      locale: 'es-CO',
      fractionDigits: 0,
      scale: 1,
    });
  });

  it('defines USD as cents (minor) with 2 fraction digits', () => {
    expect(getCurrencyPolicy('USD')).toMatchObject({
      code: 'USD',
      locale: 'en-US',
      fractionDigits: 2,
      scale: 100,
    });
  });
});

describe('toMajorUnits / toMinorUnits', () => {
  it('keeps COP pesos as-is (scale 1)', () => {
    expect(toMajorUnits(1_428_000, 'COP')).toBe(1_428_000);
    expect(toMinorUnits(1_428_000, 'COP')).toBe(1_428_000);
  });

  it('converts USD cents ↔ dollars', () => {
    expect(toMajorUnits(1_999, 'USD')).toBe(19.99);
    expect(toMinorUnits(19.99, 'USD')).toBe(1_999);
  });
});

describe('formatMoney', () => {
  it('formats COP like the previous formatMoneyCop helper', () => {
    expect(formatMoney(1_428_000, 'COP')).toMatch(/1\.428\.000/);
    expect(formatMoney(1_428_000, 'COP')).toMatch(/\$|COP/);
  });

  it('formats USD from minor units (cents)', () => {
    expect(formatMoney(1_999, 'USD')).toMatch(/19\.99/);
    expect(formatMoney(1_999, 'USD')).toMatch(/\$|USD/);
  });

  it('defaults to COP for backward compatibility', () => {
    expect(formatMoney(1000)).toBe(formatMoney(1000, 'COP'));
  });

  it('renders non-finite amounts as zero for the currency', () => {
    expect(formatMoney(Number.NaN, 'COP')).toBe(formatMoney(0, 'COP'));
    expect(formatMoney(Number.POSITIVE_INFINITY, 'USD')).toBe(formatMoney(0, 'USD'));
  });
});

// INC-029: DB money fields are `Decimal(18,4)` wire strings — the ACTUAL
// major-unit amount, never Int minor units. Feeding
// `moneyFromWire(wire).toNumber()` into legacy `formatMoney()` (which
// expects minor units) silently divides USD by 100; COP was never caught
// because its `scale` is 1. `formatMoneyFromWire()` is the correct path.
describe('formatMoneyFromWire (INC-029)', () => {
  it('formats a COP wire string correctly (no scaling needed)', () => {
    expect(formatMoneyFromWire('1428000.0000', 'COP')).toMatch(/1\.428\.000/);
  });

  it('formats a USD wire string correctly — the case formatMoney(x.toNumber()) gets wrong', () => {
    // The wire value IS $19.99 — not 1999 cents. A naive
    // `formatMoney(moneyFromWire(wire).toNumber(), 'USD')` computes
    // 19.99 / 100 = 0.1999 -> "$0.20", 100x too small.
    const wire = '19.9900';
    expect(formatMoneyFromWire(wire, 'USD')).toMatch(/19\.99/);
    expect(formatMoneyFromWire(wire, 'USD')).not.toMatch(/0\.20/);
  });

  it('falls back to COP for an unknown/invalid currency code', () => {
    expect(formatMoneyFromWire('1000.0000', 'XYZ')).toBe(formatMoneyFromWire('1000.0000', 'COP'));
  });
});

describe('parseMoneyInput', () => {
  it('parses COP display digits into peso minor/major (scale 1)', () => {
    expect(parseMoneyInput('1428000', 'COP')).toBe(1_428_000);
    expect(parseMoneyInput('1.428.000', 'COP')).toBe(1_428_000);
  });

  it('parses USD major string into cents', () => {
    expect(parseMoneyInput('19.99', 'USD')).toBe(1_999);
    expect(parseMoneyInput('19,99', 'USD')).toBe(1_999);
  });

  it('returns 0 for empty or invalid input', () => {
    expect(parseMoneyInput('', 'COP')).toBe(0);
    expect(parseMoneyInput('abc', 'USD')).toBe(0);
  });
});
