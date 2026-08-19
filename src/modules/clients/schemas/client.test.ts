import { getExampleNumber } from 'libphonenumber-js';
import examples from 'libphonenumber-js/mobile/examples';
import { describe, expect, it } from 'vitest';

import {
  CreateClientSchema,
  ListClientsQuerySchema,
  UpdateClientSchema,
} from '@/modules/clients/schemas/client';
import { CLIENT_PHONE_ISSUE_MESSAGE } from '@/shared/forms/e164-phone';

describe('ListClientsQuerySchema', () => {
  it('defaults statusOp to "is" when omitted', () => {
    const result = ListClientsQuerySchema.parse({});
    expect(result.statusOp).toBe('is');
  });

  it('accepts statusOp=isNot (regression: operator was previously dropped, no-op bug)', () => {
    const result = ListClientsQuerySchema.parse({ statusOp: 'isNot' });
    expect(result.statusOp).toBe('isNot');
  });

  it('rejects a statusOp that is not implemented', () => {
    const result = ListClientsQuerySchema.safeParse({ statusOp: 'isAnyOf' });
    expect(result.success).toBe(false);
  });
});

describe('CreateClientSchema', () => {
  it('accepts valid NIT client', () => {
    const result = CreateClientSchema.safeParse({
      kind: 'company',
      displayName: "Acme",
      taxIdType: 'nit',
      taxIdRaw: '900.123.456-8',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid NIT DV', () => {
    const result = CreateClientSchema.safeParse({
      kind: 'company',
      displayName: 'Bad',
      taxIdType: 'nit',
      taxIdRaw: '900123456-0',
    });
    expect(result.success).toBe(false);
  });

  it('rejects tax id longer than 15 digits', () => {
    const result = CreateClientSchema.safeParse({
      kind: 'company',
      displayName: 'Long id',
      taxIdType: 'other',
      taxIdRaw: '1234567890123456',
    });
    expect(result.success).toBe(false);
  });

  it('normalizes phone to E.164 for DB persistence', () => {
    const result = CreateClientSchema.safeParse({
      kind: 'company',
      displayName: 'Phone client',
      taxIdType: 'nit',
      taxIdRaw: '900.123.456-8',
      phone: '300 1234567',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe('+573001234567');
    }
  });

  it('rejects an invalid phone number', () => {
    const result = CreateClientSchema.safeParse({
      kind: 'company',
      displayName: 'Phone client',
      taxIdType: 'nit',
      taxIdRaw: '900.123.456-8',
      phone: '30012345678',
    });
    expect(result.success).toBe(false);
  });

  it('treats blank optional strings as omitted', () => {
    const result = CreateClientSchema.safeParse({
      kind: 'company',
      displayName: 'Blank optionals',
      taxIdType: 'nit',
      taxIdRaw: '900.123.456-8',
      email: '',
      phone: '',
      website: '',
      addressLine: '',
      city: '',
      region: '',
      postalCode: '',
      notes: '',
      legalName: '',
      tradeName: '',
      primaryContactName: '',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBeUndefined();
      expect(result.data.phone).toBeNull();
      expect(result.data.website).toBeUndefined();
    }
  });
});

describe('UpdateClientSchema', () => {
  it('requires tax fields together', () => {
    const result = UpdateClientSchema.safeParse({ taxIdType: 'cc' });
    expect(result.success).toBe(false);
  });

  it('accepts changing phone from CO to US E.164 on edit', () => {
    const result = UpdateClientSchema.safeParse({
      phone: '+12133734253',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe('+12133734253');
    }
  });

  it('rejects CO digits reinterpreted as US after country select (+13001234567)', () => {
    const result = UpdateClientSchema.safeParse({
      phone: '+13001234567',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.message.includes('Teléfono'))).toBe(
        true,
      );
    }
  });

  it('persists a cleared phone as null so PATCH overwrites the previous number', () => {
    const result = UpdateClientSchema.safeParse({
      phone: '',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBeNull();
      expect(JSON.stringify(result.data)).toContain('"phone":null');
    }
  });

  it('omits phone when the key is missing on PATCH (does not clear)', () => {
    const result = UpdateClientSchema.safeParse({
      displayName: 'Solo nombre',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).not.toHaveProperty('phone');
    }
  });

  it('rejects overlong phone digit strings', () => {
    const result = UpdateClientSchema.safeParse({
      phone: `+57${'3'.repeat(20)}`,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some(
          (issue) => issue.message === CLIENT_PHONE_ISSUE_MESSAGE.too_long,
        ),
      ).toBe(true);
    }
  });

  it('rejects a US number that is too long for that country', () => {
    const result = UpdateClientSchema.safeParse({
      phone: '+121337342539',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some(
          (issue) => issue.message === CLIENT_PHONE_ISSUE_MESSAGE.too_long,
        ),
      ).toBe(true);
    }
  });
});

describe('CreateClientSchema multi-country phones', () => {
  const base = {
    kind: 'individual' as const,
    displayName: 'Cliente teléfono',
    taxIdType: 'cc' as const,
    taxIdRaw: '1020304050',
  };

  it('creates with Colombian national phone', () => {
    const result = CreateClientSchema.safeParse({
      ...base,
      phone: '3001234567',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe('+573001234567');
    }
  });

  it('creates with US E.164 phone for a different country client', () => {
    const result = CreateClientSchema.safeParse({
      ...base,
      displayName: 'Cliente US',
      taxIdRaw: '1098765432',
      phone: '+12133734253',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe('+12133734253');
    }
  });

  it('creates with Mexican E.164 phone', () => {
    const result = CreateClientSchema.safeParse({
      ...base,
      displayName: 'Cliente MX',
      taxIdRaw: '1122334455',
      phone: '+525512345678',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe('+525512345678');
    }
  });

  it('creates with official Chile example and rejects an extra digit', () => {
    const chile = getExampleNumber('CL', examples);
    expect(chile).toBeDefined();
    const ok = CreateClientSchema.safeParse({
      ...base,
      displayName: 'Cliente CL',
      taxIdRaw: '1234567890',
      phone: chile!.number,
    });
    expect(ok.success).toBe(true);

    const extra = CreateClientSchema.safeParse({
      ...base,
      displayName: 'Cliente CL extra',
      taxIdRaw: '1234567891',
      phone: `${chile!.number}9`,
    });
    expect(extra.success).toBe(false);
    if (!extra.success) {
      expect(
        extra.error.issues.some(
          (issue) => issue.message === CLIENT_PHONE_ISSUE_MESSAGE.invalid,
        ),
      ).toBe(true);
    }
  });
});
