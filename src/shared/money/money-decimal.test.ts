import { describe, expect, it } from 'vitest';

import { ZERO, addMoney, mulMoney, toMoney } from '@/shared/money/money-decimal';

describe('toMoney', () => {
  it('constructs a Money from a decimal string', () => {
    expect(toMoney('1234.5678').toString()).toBe('1234.5678');
  });

  it('constructs a Money from a number', () => {
    expect(toMoney(10).toString()).toBe('10');
  });

  it('passes an existing Money instance through unchanged', () => {
    const original = toMoney('42.5');
    expect(toMoney(original)).toBe(original);
  });
});

describe('ZERO', () => {
  it('is the additive identity', () => {
    expect(ZERO.toString()).toBe('0');
  });
});

describe('addMoney', () => {
  it('sums an arbitrary list of Money values with full Decimal precision', () => {
    expect(addMoney(toMoney('1.1'), toMoney('2.2'), toMoney('3.3')).toString()).toBe('6.6');
  });

  it('returns ZERO for an empty list', () => {
    expect(addMoney().toString()).toBe('0');
  });
});

describe('mulMoney', () => {
  it('multiplies two Money values with full Decimal precision', () => {
    expect(mulMoney(toMoney('2.5'), toMoney('4')).toString()).toBe('10');
  });
});
