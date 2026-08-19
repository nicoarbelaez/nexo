'use client';

import { cn } from '@/lib/utils';
import { paymentPlanReferenceDelta } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-row-remaining';
import { formatMoney } from '@/shared/money/format-money';

type PaymentPlanReferenceDeltaProps = {
  /** "Desglose de la cotización" total — the single reference every footer sum compares against. */
  referenceTotal: number;
  /** The sum being compared (row totals, or one hito column's sum). */
  amount: number;
};

/**
 * Faltan/Sobran vs. the breakdown reference total. Reused under every
 * footer sum (row Total, and each hito column) — never one-off per caller.
 */
export function PaymentPlanReferenceDelta({
  referenceTotal,
  amount,
}: PaymentPlanReferenceDeltaProps) {
  const delta = paymentPlanReferenceDelta(referenceTotal, amount);
  if (delta === 0) return null;

  const label =
    delta > 0
      ? `Faltan ${formatMoney(delta)}`
      : `Sobran ${formatMoney(Math.abs(delta))}`;

  return (
    <span
      className={cn(
        'block text-right text-xs font-medium tabular-nums',
        delta > 0 ? 'text-muted-foreground' : 'text-destructive',
      )}
    >
      {label}
    </span>
  );
}
