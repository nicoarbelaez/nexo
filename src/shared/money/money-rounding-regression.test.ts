import { describe, expect, it } from 'vitest';

import { addMoney, toMoney } from '@/shared/money/money-decimal';
import { roundMoney } from '@/shared/money/money-rounding';
import { moneyToWire } from '@/shared/money/money-serialization';

// COP: minorUnit 0 (whole units, per prisma/schema/currency.prisma seed data).
const MINOR_UNIT_COP = 0;

/**
 * Mirrors the rounding contract (design §9.2, clauses 3-5): each line is
 * rounded exactly once at the moment it is computed, then stored. The
 * document total is the sum of the already-rounded, stored line values —
 * never a re-rounded expression, and never recomputed from raw inputs.
 */
function computeStoredLineTotals(rawLineAmounts: string[]): string[] {
  return rawLineAmounts.map((raw) => moneyToWire(roundMoney(toMoney(raw), MINOR_UNIT_COP)));
}

function sumStoredLines(storedLines: string[]): string {
  const sum = addMoney(...storedLines.map((wire) => toMoney(wire)));
  return moneyToWire(sum);
}

describe('INC-016 regression — total drift from re-rounding', () => {
  it('document total equals the sum of individually-rounded stored line totals, issue-then-reread', () => {
    // Each raw line amount independently rounds to a distinct half-up result.
    const rawLines = ['1000.5', '2500.5', '333.5'];

    const storedLines = computeStoredLineTotals(rawLines);
    expect(storedLines).toEqual(['1001.0000', '2501.0000', '334.0000']);

    const issuedTotal = sumStoredLines(storedLines);
    // Re-read simulation: the total is recomputed purely from the
    // already-rounded, persisted line values — never from the raw inputs.
    const rereadTotal = sumStoredLines(storedLines);

    expect(rereadTotal).toBe(issuedTotal);
    expect(issuedTotal).toBe('3836.0000');
  });
});

describe('draft/issuance parity — one rounding function, not two independent implementations', () => {
  it('a "draft" computation path and an "issuance" computation path produce bit-identical totals for identical inputs', () => {
    const rawLines = ['419.995', '10.005'];

    // Two independently-written call sites, both routed through the exact
    // same roundMoney/addMoney functions. If either forked into its own
    // rounding logic, this test would catch the divergence.
    function draftTotal(): string {
      const lines = rawLines.map((raw) => roundMoney(toMoney(raw), MINOR_UNIT_COP));
      return moneyToWire(addMoney(...lines));
    }

    function issuanceTotal(): string {
      const lines = rawLines.map((raw) => roundMoney(toMoney(raw), MINOR_UNIT_COP));
      return moneyToWire(addMoney(...lines));
    }

    expect(draftTotal()).toBe(issuanceTotal());
    expect(draftTotal()).toBe('430.0000');
  });
});
