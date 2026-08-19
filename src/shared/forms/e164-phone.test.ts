import { describe, expect, it } from 'vitest';

import {
  applyPhoneCountrySelect,
  countryFromE164,
  E164_MAX_DIGITS,
  formatPhoneDisplay,
  getClientPhoneIssue,
  isValidClientPhone,
  isWithinE164Length,
  normalizePhoneToE164,
  controlledPhoneValue,
} from '@/shared/forms/e164-phone';

describe('normalizePhoneToE164', () => {
  it('normalizes a Colombian national number to E.164', () => {
    expect(normalizePhoneToE164('300 1234567')).toBe('+573001234567');
    expect(normalizePhoneToE164('3001234567')).toBe('+573001234567');
  });

  it('keeps a valid E.164 number', () => {
    expect(normalizePhoneToE164('+573001234567')).toBe('+573001234567');
  });

  it('returns undefined for empty or invalid values', () => {
    expect(normalizePhoneToE164('')).toBeUndefined();
    expect(normalizePhoneToE164('   ')).toBeUndefined();
    expect(normalizePhoneToE164('123')).toBeUndefined();
    expect(normalizePhoneToE164('30012345679')).toBeUndefined();
  });
});

describe('isValidClientPhone', () => {
  it('accepts national CO and E.164', () => {
    expect(isValidClientPhone('3001234567')).toBe(true);
    expect(isValidClientPhone('+12025550123')).toBe(true);
  });

  it('rejects overlong digit strings', () => {
    const overlong = `+57${'3'.repeat(E164_MAX_DIGITS)}`;
    expect(isWithinE164Length(overlong)).toBe(false);
    expect(isValidClientPhone(overlong)).toBe(false);
  });
});

describe('formatPhoneDisplay', () => {
  it('formats E.164 for reading', () => {
    expect(formatPhoneDisplay('+573001234567')).toMatch(/57/);
  });
});

describe('countryFromE164', () => {
  it('reads country from E.164', () => {
    expect(countryFromE164('+573001234567')).toBe('CO');
    expect(countryFromE164('+12133734253')).toBe('US');
    expect(countryFromE164('')).toBeUndefined();
    expect(countryFromE164(undefined)).toBeUndefined();
  });
});

describe('country detection from +prefix', () => {
  it('resolves US and CO from international dial codes', () => {
    expect(normalizePhoneToE164('+12133734253')).toBe('+12133734253');
    expect(normalizePhoneToE164('+573001234567')).toBe('+573001234567');
  });

  it('keeps CO when typing national digits without +', () => {
    expect(normalizePhoneToE164('3001234567', 'CO')).toBe('+573001234567');
  });

  it('rejects CO national digits reinterpreted under US (+13001234567)', () => {
    expect(normalizePhoneToE164('+13001234567')).toBeUndefined();
    expect(isValidClientPhone('+13001234567')).toBe(false);
  });
});

describe('applyPhoneCountrySelect', () => {
  it('clears phone, sets country, and bumps instance key on each pick', () => {
    const first = applyPhoneCountrySelect(
      { phone: '+573001234567', country: 'CO', instanceKey: 0 },
      'US',
    );
    expect(first).toEqual({ phone: '', country: 'US', instanceKey: 1 });

    const second = applyPhoneCountrySelect(
      { phone: '+12133734253', country: 'US', instanceKey: 1 },
      'MX',
    );
    expect(second).toEqual({ phone: '', country: 'MX', instanceKey: 2 });

    const third = applyPhoneCountrySelect(second, 'CO');
    expect(third).toEqual({ phone: '', country: 'CO', instanceKey: 3 });
  });
});

describe('controlledPhoneValue', () => {
  it('hides the previous number only while pendingClear after a country pick', () => {
    expect(controlledPhoneValue('+573001234567', true)).toBeUndefined();
    expect(controlledPhoneValue('', false)).toBeUndefined();
  });

  it('does not drop NANP numbers when parsed country differs from the flag (CA vs US)', () => {
    expect(controlledPhoneValue('+15062345678', false)).toBe('+15062345678');
    expect(controlledPhoneValue('+12015550123', false)).toBe('+12015550123');
  });
});

describe('isWithinE164Length', () => {
  it(`ITU E.164 cap is ${E164_MAX_DIGITS} digits (not a per-country length)`, () => {
    expect(isWithinE164Length('+573001234567')).toBe(true);
    expect(isWithinE164Length(`+${'1'.repeat(E164_MAX_DIGITS)}`)).toBe(true);
    expect(isWithinE164Length(`+${'1'.repeat(E164_MAX_DIGITS + 1)}`)).toBe(false);
  });
});

describe('getClientPhoneIssue', () => {
  it('returns undefined for a valid US E.164', () => {
    expect(getClientPhoneIssue('+12133734253')).toBeUndefined();
  });

  it('maps US extra digits to too_long', () => {
    expect(getClientPhoneIssue('+121337342539', 'US')).toBe('too_long');
  });

  it('maps US truncated national digits to too_short', () => {
    expect(getClientPhoneIssue('21337342', 'US')).toBe('too_short');
  });

  it('maps Chile extra digit to invalid when length is still possible', () => {
    expect(getClientPhoneIssue('+562212345679', 'CL')).toBe('invalid');
  });

  it('maps ITU overflow to too_long', () => {
    expect(getClientPhoneIssue(`+57${'3'.repeat(E164_MAX_DIGITS)}`)).toBe('too_long');
  });
});
