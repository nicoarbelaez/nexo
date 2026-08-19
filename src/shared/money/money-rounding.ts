/**
 * The rounding contract (design §9.2), as a single, testable function.
 *
 * 1. Half-up away from zero — NOT banker's rounding.
 * 2. Scale is the currency's `minorUnit` (0 for COP, 2 for USD) — read from
 *    the `currency` row by the caller, never hardcoded here.
 * 3-7. Callers are responsible for applying this exactly once per line and
 *    summing already-rounded values — see money-rounding-regression.test.ts
 *    for the INC-016 regression this contract exists to prevent.
 */
import { Decimal } from '@prisma/client-runtime-utils';

import type { Money } from '@/shared/money/money-decimal';

export const ROUNDING_MODE = Decimal.ROUND_HALF_UP;

export function roundMoney(value: Money, minorUnit: number): Money {
  return value.toDecimalPlaces(minorUnit, ROUNDING_MODE);
}
