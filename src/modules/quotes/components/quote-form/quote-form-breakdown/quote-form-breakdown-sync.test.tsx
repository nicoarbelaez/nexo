// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useForm } from '@tanstack/react-form';

import { TooltipProvider } from '@/components/ui/tooltip';
import { QuoteFormBreakdownSection } from '@/modules/quotes/components/quote-form/quote-form-breakdown/breakdown/breakdown-section';
import { QuoteFormTotals } from '@/modules/quotes/components/quote-form/quote-form-totals';
import { emptyDefaults } from '@/modules/quotes/components/quote-form/quote-form-defaults';
import type { QuoteFormApi } from '@/modules/quotes/components/quote-form/use-quote-form';
import { useQuoteBreakdownStore } from '@/shared/stores/quote-breakdown-store';

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  useQuoteBreakdownStore.setState({ lines: [] });
});

function Harness() {
  const form = useForm({ defaultValues: emptyDefaults() });
  return (
    <TooltipProvider>
      <QuoteFormBreakdownSection form={form as unknown as QuoteFormApi} />
      <QuoteFormTotals />
    </TooltipProvider>
  );
}

describe('breakdown -> totals sync', () => {
  it('reflects an edited unit price in the totals bar, even with a blank Concepto', () => {
    render(<Harness />);

    const unitPrice = screen.getByLabelText('Valor unitario');
    fireEvent.change(unitPrice, { target: { value: '1000000' } });

    // qty 1 * $1,000,000 * (1 + 19% IVA) = $1,190,000 — must show even though
    // "Concepto" was never typed (that name-required filter is a persistence
    // concern, not a live-total concern).
    const totalsBar = document.querySelector('dl');
    if (!totalsBar) throw new Error('totals <dl> not found');
    expect(within(totalsBar).getByText(/1\.190\.000/).textContent).toMatch(/1\.190\.000/);
  });

  it('applies a per-item discount % before IVA in the totals bar', () => {
    render(<Harness />);

    const unitPrice = screen.getByLabelText('Valor unitario');
    fireEvent.change(unitPrice, { target: { value: '1000000' } });

    const discount = screen.getByLabelText('Descuento %');
    fireEvent.change(discount, { target: { value: '10' } });

    // qty 1 * $1,000,000 - 10% discount = $900,000; + 19% IVA = $1,071,000.
    const totalsBar = document.querySelector('dl');
    if (!totalsBar) throw new Error('totals <dl> not found');
    expect(within(totalsBar).getByText(/1\.071\.000/).textContent).toMatch(/1\.071\.000/);
  });
});
