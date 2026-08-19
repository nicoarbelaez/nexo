import { getExampleNumber, validatePhoneNumberLength } from 'libphonenumber-js';
import examples from 'libphonenumber-js/mobile/examples';
import { describe, expect, it } from 'vitest';

import {
  getClientPhoneIssue,
  isValidClientPhone,
  normalizePhoneToE164,
} from '@/shared/forms/e164-phone';
import { CreateClientSchema } from '@/modules/clients/schemas/client';

/**
 * Official Google metadata examples — do not invent national lengths.
 * Include shared calling codes (+1 NANP, +7 KZ/RU) — hiding E.164 when
 * parsed country ≠ selected flag wipes the field while typing.
 */
const COUNTRIES = ['CO', 'CL', 'US', 'CA', 'DO', 'MX', 'AR', 'PE', 'KZ', 'GB'] as const;

function example(country: (typeof COUNTRIES)[number]) {
  const phone = getExampleNumber(country, examples);
  if (!phone) throw new Error(`Missing mobile example for ${country}`);
  return phone;
}

describe('country example numbers (libphonenumber metadata)', () => {
  it.each(COUNTRIES)('%s example is valid and normalizes to its E.164', (country) => {
    const phone = example(country);
    expect(phone.isValid()).toBe(true);
    expect(normalizePhoneToE164(phone.number)).toBe(phone.number);
    expect(normalizePhoneToE164(phone.nationalNumber, country)).toBe(phone.number);
    expect(isValidClientPhone(phone.number)).toBe(true);
    expect(getClientPhoneIssue(phone.number)).toBeUndefined();
  });

  it('Chile uses fewer national digits than Colombia', () => {
    const cl = example('CL');
    const co = example('CO');
    expect(cl.nationalNumber.length).toBeLessThan(co.nationalNumber.length);
  });

  it.each(COUNTRIES)('%s rejects a truncated example (too short / invalid)', (country) => {
    const phone = example(country);
    const truncated = phone.nationalNumber.slice(0, -2);
    expect(isValidClientPhone(truncated, country)).toBe(false);
    const issue = getClientPhoneIssue(truncated, country);
    expect(issue === 'too_short' || issue === 'invalid').toBe(true);
  });

  it.each(COUNTRIES)('%s rejects an extra digit even if length is still "possible"', (country) => {
    const phone = example(country);
    const extra = `${phone.number}9`;
    expect(isValidClientPhone(extra, country)).toBe(false);
    expect(getClientPhoneIssue(extra, country)).toBeDefined();
    // Chile/CO: extra digit may still be a possible length — validity is the contract.
    if (validatePhoneNumberLength(extra, country) === undefined) {
      expect(getClientPhoneIssue(extra, country)).toBe('invalid');
    }
  });

  it.each(COUNTRIES)('%s rejects same-length zeros (length ≠ valid prefix)', (country) => {
    const phone = example(country);
    const zeros = `+${phone.countryCallingCode}${'0'.repeat(phone.nationalNumber.length)}`;
    expect(isValidClientPhone(zeros, country)).toBe(false);
    expect(getClientPhoneIssue(zeros, country)).toBe('invalid');
  });

  it.each(COUNTRIES)('%s example survives CreateClientSchema (save path)', (country) => {
    const phone = example(country);
    const result = CreateClientSchema.safeParse({
      kind: 'individual',
      displayName: `Cliente ${country}`,
      taxIdType: 'cc',
      taxIdRaw: '1020304050',
      phone: phone.number,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe(phone.number);
    }
  });

  it('rejects Colombian 300 1234567 when interpreted as Canada/NANP', () => {
    expect(isValidClientPhone('3001234567', 'CA')).toBe(false);
    expect(isValidClientPhone('(300) 123-4567', 'CA')).toBe(false);
    expect(isValidClientPhone('+13301234567')).toBe(false);
    expect(getClientPhoneIssue('(300) 123-4567', 'CA')).toBe('invalid');
    expect(isValidClientPhone('3001234567', 'CO')).toBe(true);
  });
});
