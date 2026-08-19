import { describe, expect, it } from 'vitest';

import { toMoney } from '@/shared/money/money-decimal';
import { roundMoney } from '@/shared/money/money-rounding';

describe('roundMoney — half-up away from zero', () => {
  it("rounds .5 up, not to the nearest even value (not banker's rounding)", () => {
    expect(roundMoney(toMoney('0.5'), 0).toString()).toBe('1');
    expect(roundMoney(toMoney('2.5'), 0).toString()).toBe('3');
  });

  it('rounds -.5 away from zero', () => {
    expect(roundMoney(toMoney('-0.5'), 0).toString()).toBe('-1');
  });
});

describe('roundMoney — respects the currency minorUnit', () => {
  it('COP (minorUnit 0): rounds to whole units', () => {
    expect(roundMoney(toMoney('1234.56'), 0).toString()).toBe('1235');
  });

  it('USD (minorUnit 2): rounds to cents', () => {
    expect(roundMoney(toMoney('1234.565'), 2).toString()).toBe('1234.57');
  });
});
