// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { PaymentPlanReferenceDelta } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-table/payment-plan-reference-delta';

afterEach(() => {
  cleanup();
});

describe('PaymentPlanReferenceDelta', () => {
  it('shows Faltan when the amount is below the reference total', () => {
    render(<PaymentPlanReferenceDelta referenceTotal={1000} amount={400} />);
    expect(screen.getByText(/faltan/i).textContent).toMatch(/600/);
  });

  it('shows Sobran when the amount is above the reference total', () => {
    render(<PaymentPlanReferenceDelta referenceTotal={1000} amount={1500} />);
    expect(screen.getByText(/sobran/i).textContent).toMatch(/500/);
  });

  it('shows nothing when the amount exactly matches the reference total', () => {
    const { container } = render(
      <PaymentPlanReferenceDelta referenceTotal={1000} amount={1000} />,
    );
    expect(container.textContent).toBe('');
  });
});
