import { describe, expect, it } from 'vitest';

import { toMoney } from '@/shared/money/money-decimal';
import {
  MoneyWireSchema,
  moneyFromWire,
  moneyToDisplayNumber,
  moneyToWire,
} from '@/shared/money/money-serialization';

describe('moneyToWire', () => {
  it('serializes at a fixed scale of 4 decimal places', () => {
    expect(moneyToWire(toMoney('1234.56'))).toBe('1234.5600');
  });

  it('preserves negative amounts', () => {
    expect(moneyToWire(toMoney('-42'))).toBe('-42.0000');
  });
});

describe('moneyFromWire', () => {
  it('parses a wire string back into a Money', () => {
    expect(moneyFromWire('1234.5600').toString()).toBe('1234.56');
  });

  it('round-trips through moneyToWire/moneyFromWire without drift', () => {
    const original = toMoney('987.1234');
    const roundTripped = moneyFromWire(moneyToWire(original));
    expect(roundTripped.toString()).toBe(original.toString());
  });

  it('rejects a malformed wire string', () => {
    expect(() => moneyFromWire('12.34.56')).toThrow();
    expect(() => moneyFromWire('abc')).toThrow();
  });
});

describe('MoneyWireSchema', () => {
  it('accepts valid decimal-string shapes', () => {
    expect(MoneyWireSchema.safeParse('1234.5600').success).toBe(true);
    expect(MoneyWireSchema.safeParse('-1234.56').success).toBe(true);
    expect(MoneyWireSchema.safeParse('0').success).toBe(true);
  });

  it('rejects non-decimal-string shapes', () => {
    expect(MoneyWireSchema.safeParse('1,234.56').success).toBe(false);
    expect(MoneyWireSchema.safeParse('1234.56789').success).toBe(false);
    expect(MoneyWireSchema.safeParse('abc').success).toBe(false);
    expect(MoneyWireSchema.safeParse(1234.56).success).toBe(false);
  });
});

describe('moneyToDisplayNumber', () => {
  it('is the only sanctioned Decimal -> number conversion, applied after rounding', () => {
    expect(moneyToDisplayNumber(toMoney('1234.565'), 2)).toBe(1234.57);
    expect(moneyToDisplayNumber(toMoney('1234.56'), 0)).toBe(1235);
  });
});
