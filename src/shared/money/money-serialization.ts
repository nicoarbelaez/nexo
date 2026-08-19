/**
 * Decimal <-> wire string codec. A `Decimal` instance never crosses
 * `NextResponse.json` (design §9.4) — every mapper converts via
 * `moneyToWire()` before the value leaves the service, and DTO/Zod schemas
 * declare money fields as `string` via `MoneyWireSchema`.
 */
import { z } from 'zod';

import { toMoney, type Money } from '@/shared/money/money-decimal';
import { roundMoney } from '@/shared/money/money-rounding';

/** Fixed scale for the wire representation — matches `numeric(18,4)` storage. */
const WIRE_SCALE = 4;

export const MoneyWireSchema: z.ZodType<string> = z
  .string()
  .regex(/^-?\d+(\.\d{1,4})?$/, 'Invalid money wire format');

/** "1234.5600" — fixed scale 4, sign preserved. */
export function moneyToWire(value: Money): string {
  return value.toFixed(WIRE_SCALE);
}

export function moneyFromWire(value: string): Money {
  return toMoney(MoneyWireSchema.parse(value));
}

/**
 * The ONLY sanctioned Decimal -> number conversion in the codebase. Safe
 * because it happens after rounding, purely for `Intl.NumberFormat` display.
 */
export function moneyToDisplayNumber(value: Money, minorUnit: number): number {
  return roundMoney(value, minorUnit).toNumber();
}
