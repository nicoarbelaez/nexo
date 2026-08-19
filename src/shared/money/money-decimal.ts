/**
 * The Decimal boundary. This is the ONLY file in the repo that constructs a
 * `Decimal` instance from an external value (string/number). Every other
 * money-related file imports `Money`/`toMoney` from here instead of
 * importing `Decimal` directly.
 *
 * `Decimal` is imported from `@prisma/client-runtime-utils` — never from
 * `decimal.js` (that would be a second Decimal implementation, exactly what
 * this module exists to prevent, see design §9.3).
 */
import { Decimal } from '@prisma/client-runtime-utils';

export type Money = Decimal;

/**
 * Accepts `string | number | Decimal`. `number` is accepted because form
 * inputs produce them — it is the only number-in door, and it is lossy
 * above 2^53, which `MAX_CURRENCY_MAJOR_AMOUNT` already precludes.
 */
export function toMoney(value: string | number | Decimal): Money {
  return value instanceof Decimal ? value : new Decimal(value);
}

export const ZERO: Money = new Decimal(0);

export function addMoney(...values: Money[]): Money {
  return values.reduce((sum, value) => sum.plus(value), ZERO);
}

export function mulMoney(a: Money, b: Money): Money {
  return a.times(b);
}
