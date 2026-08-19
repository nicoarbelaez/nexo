import { describe, expect, it } from 'vitest';

import {
  CreateSupplierSchema,
  ListSuppliersQuerySchema,
  UpdateSupplierSchema,
} from '@/modules/suppliers/schemas/supplier';

describe('CreateSupplierSchema', () => {
  it('accepts a valid NIT supplier', () => {
    const result = CreateSupplierSchema.safeParse({
      kind: 'company',
      displayName: 'Proveedor SAS',
      taxIdType: 'nit',
      taxIdRaw: '900.123.456-8',
    });
    expect(result.success).toBe(true);
  });

  it('rejects an invalid NIT check digit', () => {
    const result = CreateSupplierSchema.safeParse({
      kind: 'company',
      displayName: 'Bad',
      taxIdType: 'nit',
      taxIdRaw: '900123456-0',
    });
    expect(result.success).toBe(false);
  });

  it('treats blank optional strings as omitted', () => {
    const result = CreateSupplierSchema.safeParse({
      kind: 'individual',
      displayName: 'Proveedor persona',
      taxIdType: 'cc',
      taxIdRaw: '1020304050',
      email: '',
      phone: '',
      bankName: '',
      bankAccountNumber: '',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBeUndefined();
      expect(result.data.bankName).toBeUndefined();
    }
  });

  it('normalizes phone to E.164', () => {
    const result = CreateSupplierSchema.safeParse({
      kind: 'company',
      displayName: 'Proveedor tel',
      taxIdType: 'nit',
      taxIdRaw: '900.123.456-8',
      phone: '300 1234567',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe('+573001234567');
    }
  });

  it('accepts banking fields', () => {
    const result = CreateSupplierSchema.safeParse({
      kind: 'company',
      displayName: 'Proveedor banco',
      taxIdType: 'nit',
      taxIdRaw: '900.123.456-8',
      bankName: 'Bancolombia',
      bankAccountType: 'ahorros',
      bankAccountNumber: '123456789',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.bankName).toBe('Bancolombia');
    }
  });
});

describe('UpdateSupplierSchema', () => {
  it('requires tax fields together', () => {
    const result = UpdateSupplierSchema.safeParse({ taxIdType: 'cc' });
    expect(result.success).toBe(false);
  });

  it('allows partial updates without tax fields', () => {
    const result = UpdateSupplierSchema.safeParse({ displayName: 'Nuevo nombre' });
    expect(result.success).toBe(true);
  });
});

describe('ListSuppliersQuerySchema', () => {
  it('defaults sort to createdAt', () => {
    const result = ListSuppliersQuerySchema.parse({});
    expect(result.sort).toBe('createdAt');
  });

  it('rejects a sort field outside the allowlist', () => {
    const result = ListSuppliersQuerySchema.safeParse({ sort: 'bankName' });
    expect(result.success).toBe(false);
  });
});
