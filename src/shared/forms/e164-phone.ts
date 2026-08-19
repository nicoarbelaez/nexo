import {
  isValidPhoneNumber,
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
  type CountryCode,
} from 'libphonenumber-js';

export const DEFAULT_PHONE_COUNTRY: CountryCode = 'CO';

/** ITU-T E.164 max length (digits, excluding `+`). Not a per-country length. */
export const E164_MAX_DIGITS = 15;

export type ClientPhoneIssue = 'too_short' | 'too_long' | 'invalid';

export const CLIENT_PHONE_ISSUE_MESSAGE: Record<ClientPhoneIssue, string> = {
  too_short: 'El teléfono es demasiado corto para ese país',
  too_long: 'El teléfono es demasiado largo para ese país',
  invalid: 'Teléfono inválido. Revisa el número o el país del indicador.',
};

export function isWithinE164Length(raw: string): boolean {
  return raw.replace(/\D/g, '').length <= E164_MAX_DIGITS;
}

/**
 * Country-aware issue: length (TOO_SHORT / TOO_LONG) when metadata says so,
 * otherwise `invalid` (wrong prefix / Chile extra digit still "possible").
 */
export function getClientPhoneIssue(
  raw: string,
  defaultCountry: CountryCode = DEFAULT_PHONE_COUNTRY,
): ClientPhoneIssue | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return 'invalid';
  if (!isWithinE164Length(trimmed)) return 'too_long';
  if (isValidPhoneNumber(trimmed, defaultCountry) || isValidPhoneNumber(trimmed)) {
    return undefined;
  }
  const length =
    validatePhoneNumberLength(trimmed, defaultCountry) ?? validatePhoneNumberLength(trimmed);
  if (length === 'TOO_SHORT') return 'too_short';
  if (length === 'TOO_LONG') return 'too_long';
  return 'invalid';
}

export function normalizePhoneToE164(
  raw: string,
  defaultCountry: CountryCode = DEFAULT_PHONE_COUNTRY,
): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const parsed =
    parsePhoneNumberFromString(trimmed, defaultCountry) ?? parsePhoneNumberFromString(trimmed);
  if (!parsed?.isValid()) return undefined;
  return parsed.number;
}

export function isValidClientPhone(
  raw: string,
  defaultCountry: CountryCode = DEFAULT_PHONE_COUNTRY,
): boolean {
  return getClientPhoneIssue(raw, defaultCountry) === undefined;
}

export function formatPhoneDisplay(raw: string): string {
  const parsed =
    parsePhoneNumberFromString(raw, DEFAULT_PHONE_COUNTRY) ?? parsePhoneNumberFromString(raw);
  return parsed?.formatInternational() ?? raw;
}

/** Country inferred from an E.164 value, if any. */
export function countryFromE164(raw: string | undefined): CountryCode | undefined {
  if (!raw?.trim()) return undefined;
  return parsePhoneNumberFromString(raw.trim())?.country;
}

/**
 * After a country dropdown pick the form may still hold the previous E.164
 * for one frame. Hide it with pendingClear — never by comparing parsed
 * country vs flag (NANP +1 shares US/CA/DO; that wipe dropped valid numbers).
 */
export function controlledPhoneValue(
  raw: string | undefined,
  pendingClear: boolean,
): string | undefined {
  if (pendingClear) return undefined;
  const trimmed = raw?.trim();
  return trimmed || undefined;
}

export type PhoneCountryUiState = {
  phone: string;
  country: CountryCode;
  /** Bump to remount react-phone-number-input after a dropdown country pick. */
  instanceKey: number;
};

/**
 * Dropdown country pick: clear national digits and remount the input.
 * Remount avoids digit migration (CO→US mangling) and gate/desync bugs after
 * multiple country changes without save.
 */
export function applyPhoneCountrySelect(
  state: PhoneCountryUiState,
  picked: CountryCode,
): PhoneCountryUiState {
  return {
    phone: '',
    country: picked,
    instanceKey: state.instanceKey + 1,
  };
}
