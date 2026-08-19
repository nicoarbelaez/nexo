import { describe, expect, it } from 'vitest';

import { formatQuoteNumber } from '@/modules/quotes/components/quotes/format/format-quote-number';

describe('formatQuoteNumber', () => {
  it('renders an issued number with a leading hash', () => {
    expect(formatQuoteNumber(101)).toBe('#101');
  });

  it('renders a draft placeholder when number is null (spec: no number before issuance)', () => {
    expect(formatQuoteNumber(null)).toBe('Borrador');
  });
});
