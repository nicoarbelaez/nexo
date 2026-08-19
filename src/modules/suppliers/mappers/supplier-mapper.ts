import type { Supplier } from '@/generated/prisma';
import { formatTaxIdDisplay } from '@/modules/clients/lib/tax-id/normalize-tax-id';
import { validateTaxId } from '@/modules/clients/lib/tax-id/validate-tax-id';
import type {
  CreateSupplierInput,
  UpdateSupplierInput,
} from '@/modules/suppliers/schemas/supplier';

export type SupplierDto = {
  id: string;
  issuerId: string;
  kind: Supplier['kind'];
  displayName: string;
  legalName: string | null;
  taxIdType: Supplier['taxIdType'];
  taxIdNumber: string;
  taxIdDv: string | null;
  taxIdDisplay: string;
  email: string | null;
  phone: string | null;
  addressLine: string | null;
  city: string | null;
  region: string | null;
  postalCode: string | null;
  country: string;
  bankName: string | null;
  bankAccountType: string | null;
  bankAccountNumber: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export function toSupplierDto(supplier: Supplier): SupplierDto {
  return {
    id: supplier.id,
    issuerId: supplier.issuerId,
    kind: supplier.kind,
    displayName: supplier.displayName,
    legalName: supplier.legalName,
    taxIdType: supplier.taxIdType,
    taxIdNumber: supplier.taxIdNumber,
    taxIdDv: supplier.taxIdDv,
    taxIdDisplay: formatTaxIdDisplay(supplier.taxIdNumber, supplier.taxIdDv),
    email: supplier.email,
    phone: supplier.phone,
    addressLine: supplier.addressLine,
    city: supplier.city,
    region: supplier.region,
    postalCode: supplier.postalCode,
    country: supplier.country,
    bankName: supplier.bankName,
    bankAccountType: supplier.bankAccountType,
    bankAccountNumber: supplier.bankAccountNumber,
    notes: supplier.notes,
    createdAt: supplier.createdAt.toISOString(),
    updatedAt: supplier.updatedAt.toISOString(),
    deletedAt: supplier.deletedAt?.toISOString() ?? null,
  };
}

export function resolveTaxFields(input: {
  taxIdType: CreateSupplierInput['taxIdType'];
  taxIdRaw: string;
}) {
  const result = validateTaxId({
    type: input.taxIdType,
    raw: input.taxIdRaw,
  });
  if (!result.ok) {
    throw new Error(result.error);
  }
  return {
    taxIdType: result.type,
    taxIdNumber: result.number,
    taxIdDv: result.dv,
  };
}

export function pickSupplierUpdateData(
  input: UpdateSupplierInput,
): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  const keys = [
    'kind',
    'displayName',
    'legalName',
    'email',
    'phone',
    'addressLine',
    'city',
    'region',
    'postalCode',
    'country',
    'bankName',
    'bankAccountType',
    'bankAccountNumber',
    'notes',
  ] as const;

  for (const key of keys) {
    if (input[key] !== undefined) {
      data[key] = input[key];
    }
  }
  return data;
}
