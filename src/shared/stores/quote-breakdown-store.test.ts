import { beforeEach, describe, expect, it } from 'vitest';

import { useQuoteBreakdownStore } from '@/shared/stores/quote-breakdown-store';

beforeEach(() => {
  useQuoteBreakdownStore.setState({ lines: [] });
});

describe('useQuoteBreakdownStore', () => {
  it('starts with no lines', () => {
    expect(useQuoteBreakdownStore.getState().lines).toEqual([]);
  });

  it('replaces lines on setBreakdownLines', () => {
    const lines = [
      { gross: 1000, lineSubtotal: 1000, taxAmount: 190, withholdingAmount: 0, lineTotal: 1190 },
    ];
    useQuoteBreakdownStore.getState().setBreakdownLines(lines);
    expect(useQuoteBreakdownStore.getState().lines).toEqual(lines);
  });

  it('overwrites (not merges) previous lines', () => {
    useQuoteBreakdownStore
      .getState()
      .setBreakdownLines([
        { gross: 100, lineSubtotal: 100, taxAmount: 0, withholdingAmount: 0, lineTotal: 100 },
      ]);
    useQuoteBreakdownStore.getState().setBreakdownLines([]);
    expect(useQuoteBreakdownStore.getState().lines).toEqual([]);
  });
});
