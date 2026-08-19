import type { Supplier } from '@/generated/prisma';

export function buildSupplier(overrides: Partial<Supplier> = {}): Supplier {
  return {
    id: 'supplier_1',
    issuerId: 'issuer_1',
    ownerUserId: 'user_1',
    kind: 'company',
    displayName: 'Proveedor SAS',
    legalName: null,
    taxIdType: 'nit',
    taxIdNumber: '900123456',
    taxIdDv: '8',
    email: null,
    phone: null,
    addressLine: null,
    city: null,
    region: null,
    postalCode: null,
    country: 'CO',
    bankName: null,
    bankAccountType: null,
    bankAccountNumber: null,
    notes: null,
    createdAt: new Date('2026-08-01T00:00:00.000Z'),
    updatedAt: new Date('2026-08-01T00:00:00.000Z'),
    deletedAt: null,
    ...overrides,
  };
}
