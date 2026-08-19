import type { Client, Issuer } from '@/generated/prisma';

export function buildClient(overrides: Partial<Client> = {}): Client {
  const now = new Date('2026-08-10T12:00:00.000Z');
  return {
    id: 'client_1',
    issuerId: 'issuer_1',
    ownerUserId: 'user_1',
    kind: 'company',
    displayName: "Acme",
    legalName: null,
    tradeName: null,
    primaryContactName: null,
    taxIdType: 'nit',
    taxIdNumber: '900123456',
    taxIdDv: '8',
    email: null,
    phone: null,
    website: null,
    logoUrl: null,
    addressLine: null,
    city: null,
    region: null,
    postalCode: null,
    country: 'CO',
    status: 'active',
    notes: null,
    defaultCurrencyCode: 'COP',
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    ...overrides,
  };
}

export function buildIssuer(overrides: Partial<Issuer> = {}): Issuer {
  const now = new Date('2026-08-10T12:00:00.000Z');
  return {
    id: 'issuer_1',
    legalName: 'Test Issuer',
    tradeName: null,
    taxIdType: 'nit',
    taxIdNumber: '9001',
    taxIdDv: '1',
    email: null,
    phone: null,
    website: null,
    logoUrl: null,
    signatureImageUrl: null,
    signatureNote: null,
    addressLine: null,
    city: null,
    region: null,
    postalCode: null,
    country: 'CO',
    defaultCurrencyCode: 'COP',
    isDefault: false,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}
