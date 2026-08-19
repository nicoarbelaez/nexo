/**
 * Central money formatting for the app.
 *
 * Storage contract: amounts are always integer **minor units** for the currency
 * (COP: pesos with scale 1; USD: cents with scale 100). Format only at the UI /
 * PDF boundary via Intl.NumberFormat — never store formatted strings.
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat
 */

import { moneyFromWire, moneyToDisplayNumber } from '@/shared/money/money-serialization';

/** Upper bound for a single money input across the app (major units). */
export const MAX_CURRENCY_MAJOR_AMOUNT = 999_999_999;

/** `isAllowed` guard for currency inputs capped at {@link MAX_CURRENCY_MAJOR_AMOUNT}. */
export function isCurrencyAmountAllowed(floatValue: number | undefined): boolean {
  return floatValue == null || floatValue <= MAX_CURRENCY_MAJOR_AMOUNT;
}

export const SUPPORTED_CURRENCIES = ['COP', 'USD'] as const;

export type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number];

export type CurrencyPolicy = {
  code: CurrencyCode;
  /** Locale that owns grouping/decimal/currency placement for this code. */
  locale: string;
  /** ISO 4217 fraction digits used when formatting major units. */
  fractionDigits: number;
  /** Multiply major → minor (COP pesos=1, USD dollars→cents=100). */
  scale: number;
  /** NumericFormat separators for live currency inputs. */
  thousandSeparator: string;
  decimalSeparator: string;
  /** Prefix shown in inputs (narrow symbol). */
  prefix: string;
};

const CURRENCY_POLICIES: Record<CurrencyCode, CurrencyPolicy> = {
  COP: {
    code: 'COP',
    locale: 'es-CO',
    fractionDigits: 0,
    scale: 1,
    thousandSeparator: '.',
    decimalSeparator: ',',
    prefix: '$ ',
  },
  USD: {
    code: 'USD',
    locale: 'en-US',
    fractionDigits: 2,
    scale: 100,
    thousandSeparator: ',',
    decimalSeparator: '.',
    prefix: '$',
  },
};

const formatterCache = new Map<string, Intl.NumberFormat>();

export function isCurrencyCode(value: string): value is CurrencyCode {
  return (SUPPORTED_CURRENCIES as readonly string[]).includes(value);
}

export function getCurrencyPolicy(currency: CurrencyCode): CurrencyPolicy {
  return CURRENCY_POLICIES[currency];
}

export function toMajorUnits(amountMinor: number, currency: CurrencyCode): number {
  const { scale } = getCurrencyPolicy(currency);
  return amountMinor / scale;
}

export function toMinorUnits(amountMajor: number, currency: CurrencyCode): number {
  const { scale } = getCurrencyPolicy(currency);
  return Math.round(amountMajor * scale);
}

function getFormatter(currency: CurrencyCode): Intl.NumberFormat {
  const policy = getCurrencyPolicy(currency);
  const key = `${policy.locale}:${policy.code}:${policy.fractionDigits}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(policy.locale, {
      style: 'currency',
      currency: policy.code,
      minimumFractionDigits: policy.fractionDigits,
      maximumFractionDigits: policy.fractionDigits,
    });
    formatterCache.set(key, formatter);
  }
  return formatter;
}

/**
 * Format integer minor units for display.
 * @example formatMoney(1_428_000, 'COP') // "$ 1.428.000"
 * @example formatMoney(1_999, 'USD') // "$19.99"
 *
 * PRE-DATES the `Decimal(18,4)` money redesign (INC-029): amounts stored on
 * `document`/`payment`/etc. are no longer integer minor units — they are
 * real major-unit decimals (`numeric(18,4)`), serialized as wire strings via
 * `moneyToWire()`. Feeding `moneyFromWire(wire).toNumber()` directly into
 * THIS function silently divides USD amounts by 100 (COP is unaffected only
 * because its `scale` happens to be 1). Use `formatMoneyFromWire()` below
 * for anything sourced from a DB/API money field — this function stays for
 * legacy Int-minor-unit callers until INC-029's full migration lands.
 */
export function formatMoney(amountMinor: number, currency: CurrencyCode = 'COP'): string {
  const safe = Number.isFinite(amountMinor) ? amountMinor : 0;
  return getFormatter(currency).format(toMajorUnits(safe, currency));
}

/**
 * The sanctioned formatter for a `Decimal(18,4)` money field's wire string
 * (INC-029) — rounds via `moneyToDisplayNumber()` (the one sanctioned
 * Decimal→number conversion) to the currency's real fraction digits, then
 * formats with the same `Intl.NumberFormat` policy as `formatMoney()`. No
 * minor-unit scaling: the wire value already IS the major-unit amount.
 * @example formatMoneyFromWire('1428000.0000', 'COP') // "$ 1.428.000"
 * @example formatMoneyFromWire('19.9900', 'USD') // "$19.99"
 */
export function formatMoneyFromWire(wire: string, currencyCode: string): string {
  const currency = isCurrencyCode(currencyCode) ? currencyCode : 'COP';
  const policy = getCurrencyPolicy(currency);
  const amount = moneyToDisplayNumber(moneyFromWire(wire), policy.fractionDigits);
  return getFormatter(currency).format(amount);
}

/**
 * Parse a user-typed numeric string (optionally with grouping separators) into
 * integer minor units for `currency`.
 */
export function parseMoneyInput(raw: string, currency: CurrencyCode = 'COP'): number {
  const policy = getCurrencyPolicy(currency);
  const trimmed = raw.trim();
  if (!trimmed) return 0;

  const normalized = normalizeNumericString(trimmed, policy.fractionDigits);
  if (!normalized) return 0;
  const major = Number(normalized);
  if (!Number.isFinite(major)) return 0;
  return toMinorUnits(major, currency);
}

function normalizeNumericString(raw: string, fractionDigits: number): string {
  const cleaned = raw.replace(/[^\d.,-]/g, '');
  if (!cleaned || cleaned === '-' || cleaned === '.' || cleaned === ',') {
    return '';
  }

  if (fractionDigits === 0) {
    return cleaned.replace(/[^\d-]/g, '');
  }

  const lastDot = cleaned.lastIndexOf('.');
  const lastComma = cleaned.lastIndexOf(',');
  const decimalIndex = Math.max(lastDot, lastComma);
  if (decimalIndex < 0) {
    return cleaned.replace(/[^\d-]/g, '');
  }

  const intPart = cleaned.slice(0, decimalIndex).replace(/[^\d-]/g, '');
  const fracPart = cleaned
    .slice(decimalIndex + 1)
    .replace(/[^\d]/g, '')
    .slice(0, fractionDigits);
  return `${intPart}.${fracPart}`;
}
