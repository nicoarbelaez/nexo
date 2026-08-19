import { toMoney } from '@/shared/money/money-decimal';
import { roundMoney as roundDecimalMoney } from '@/shared/money/money-rounding';

const ONE = toMoney(1);

export type LineTotalInput = {
  quantity: number;
  unitPrice: number;
  discountRate?: number | null;
  taxRate?: number | null;
  withholdingRate?: number | null;
  /** Currency's minor-unit scale (0 for COP, 2 for USD). Defaults to 0 (COP). */
  minorUnit?: number;
};

export type LineTotalResult = {
  /** qty * unitPrice, before the item's own discount. */
  gross: number;
  lineSubtotal: number;
  taxAmount: number;
  withholdingAmount: number;
  lineTotal: number;
};

/**
 * Half-up rounding at the currency's minor-unit scale — the single rounding
 * contract (design §9.2), delegating to `@/shared/money`. Defaults
 * `minorUnit` to 0 (COP) for callers that don't yet thread a currency
 * through (task 6.10's `resolve-payment-plan.ts`).
 */
export function roundMoney(value: number, minorUnit = 0): number {
  return roundDecimalMoney(toMoney(value), minorUnit).toNumber();
}

/**
 * qty * unitPrice → discount → tax on discounted subtotal.
 * Withholding is computed for document totals but not added to lineTotal.
 *
 * Uses `Decimal` internally (task 6.5) — the exact float-drift class of bug
 * INC-016 exists to prevent. Returns plain `number` (the DTO wire-string
 * migration described in design §9.4 is a separate, larger boundary change
 * not in this batch's scope).
 */
export function computeLineTotal(input: LineTotalInput): LineTotalResult {
  const minorUnit = input.minorUnit ?? 0;
  const quantity = toMoney(input.quantity);
  const unitPrice = toMoney(input.unitPrice);
  const discountRate = toMoney(input.discountRate ?? 0);
  const taxRate = toMoney(input.taxRate ?? 0);
  const withholdingRate = toMoney(input.withholdingRate ?? 0);

  const gross = quantity.times(unitPrice);
  const lineSubtotal = roundDecimalMoney(
    gross.times(ONE.minus(discountRate.div(100))),
    minorUnit,
  );
  const taxAmount = roundDecimalMoney(lineSubtotal.times(taxRate.div(100)), minorUnit);
  const withholdingAmount = roundDecimalMoney(
    lineSubtotal.times(withholdingRate.div(100)),
    minorUnit,
  );
  const lineTotal = lineSubtotal.plus(taxAmount);

  return {
    gross: gross.toNumber(),
    lineSubtotal: lineSubtotal.toNumber(),
    taxAmount: taxAmount.toNumber(),
    withholdingAmount: withholdingAmount.toNumber(),
    lineTotal: lineTotal.toNumber(),
  };
}
