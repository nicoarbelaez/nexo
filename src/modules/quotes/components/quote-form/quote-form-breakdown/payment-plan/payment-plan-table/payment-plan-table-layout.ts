import { MAX_CURRENCY_MAJOR_AMOUNT } from '@/shared/money/format-money';

export const PAYMENT_PLAN_MAX_PERCENT = 100;
export const PAYMENT_PLAN_MAX_AMOUNT = MAX_CURRENCY_MAJOR_AMOUNT;

export function isPaymentPlanAmountAllowed(floatValue: number | undefined): boolean {
  return floatValue == null || floatValue <= PAYMENT_PLAN_MAX_AMOUNT;
}

export const paymentPlanColClassName = {
  concept: 'min-w-45',
  /**
   * Every hito header renders an Input + basis-toggle button + delete
   * button (~140px minimum) regardless of basis — a table column can't be
   * narrower than its own header, so percent and amount share one width.
   * Narrowing percent alone here previously squeezed that header row until
   * the rename input collapsed to nothing.
   */
  hito: 'min-w-35',
  total: 'min-w-35',
  actions: 'min-w-16',
} as const;

/** Reserved column ids and hito columns all get a fixed width — see `hito` above for why. */
export function paymentPlanColWidthClass(columnId: string): string {
  if (columnId === 'concept') return paymentPlanColClassName.concept;
  if (columnId === 'total') return paymentPlanColClassName.total;
  if (columnId === 'actions') return paymentPlanColClassName.actions;
  return paymentPlanColClassName.hito;
}
