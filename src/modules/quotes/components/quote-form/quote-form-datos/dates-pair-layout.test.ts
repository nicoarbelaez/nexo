import { describe, expect, it } from 'vitest';

import {
  quoteFormDatosDateFieldClassName,
  quoteFormDatosDateIssueClassName,
  quoteFormDatosDatePairClassName,
} from '@/modules/quotes/components/quote-form/quote-form-datos/dates-pair-layout';

describe('quote form datos dates pair layout', () => {
  it('pairs emission and vigencia in two columns from md up', () => {
    expect(quoteFormDatosDatePairClassName).toContain('md:grid-cols-2');
    expect(quoteFormDatosDatePairClassName).toContain('md:gap-5');
  });

  it('stacks the label above the control on desktop pair columns', () => {
    expect(quoteFormDatosDateFieldClassName).toContain('md:grid-cols-1');
    expect(quoteFormDatosDateFieldClassName).toContain(
      'md:[&>div:first-child]:pt-0',
    );
  });

  it('keeps a mobile-only divider under emission without a desktop Separator', () => {
    expect(quoteFormDatosDateIssueClassName).toContain('max-md:border-b');
    expect(quoteFormDatosDateIssueClassName).toContain(
      quoteFormDatosDateFieldClassName,
    );
  });
});
