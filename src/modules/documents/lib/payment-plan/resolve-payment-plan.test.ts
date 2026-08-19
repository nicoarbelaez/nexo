import { describe, expect, it } from 'vitest';

import { resolveCellAmount } from '@/modules/documents/lib/payment-plan/resolve-payment-plan';

describe('resolveCellAmount', () => {
  it('resolves a percent cell against the row total', () => {
    expect(
      resolveCellAmount({ percent: 50, amount: null }, 'percent', 1000),
    ).toBe(500);
  });

  it('rounds fractional percent results', () => {
    expect(
      resolveCellAmount({ percent: 33.33, amount: null }, 'percent', 1000),
    ).toBe(333);
  });

  it('resolves to 0 when row total is 0', () => {
    expect(
      resolveCellAmount({ percent: 50, amount: null }, 'percent', 0),
    ).toBe(0);
  });

  it('resolves an amount cell to its own value', () => {
    expect(
      resolveCellAmount({ percent: null, amount: 200_000 }, 'amount', 1000),
    ).toBe(200_000);
  });

  it('clamps a negative amount to zero', () => {
    expect(
      resolveCellAmount({ percent: null, amount: -100 }, 'amount', 1000),
    ).toBe(0);
  });

  it('treats a null percent as 0', () => {
    expect(
      resolveCellAmount({ percent: null, amount: null }, 'percent', 1000),
    ).toBe(0);
  });

  it('treats a null amount as 0', () => {
    expect(
      resolveCellAmount({ percent: null, amount: null }, 'amount', 1000),
    ).toBe(0);
  });
});
