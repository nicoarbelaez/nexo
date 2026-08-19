import type { SupplierDto } from '@/modules/suppliers/mappers/supplier-mapper';
import type { CreateSupplierFormValues } from '@/modules/suppliers/schemas/supplier';
import { normalizePhoneToE164 } from '@/shared/forms/e164-phone';

export function defaultsFromSupplier(
  supplier?: SupplierDto | null,
): CreateSupplierFormValues {
  if (!supplier) {
    return {
      kind: 'company',
      displayName: '',
      taxIdType: 'nit',
      taxIdRaw: '',
      country: 'CO',
    };
  }

  return {
    kind: supplier.kind,
    displayName: supplier.displayName,
    legalName: supplier.legalName ?? undefined,
    taxIdType: supplier.taxIdType,
    taxIdRaw: supplier.taxIdDisplay,
    email: supplier.email ?? undefined,
    phone: supplier.phone
      ? (normalizePhoneToE164(supplier.phone) ?? supplier.phone)
      : undefined,
    addressLine: supplier.addressLine ?? undefined,
    city: supplier.city ?? undefined,
    region: supplier.region ?? undefined,
    postalCode: supplier.postalCode ?? undefined,
    country: supplier.country,
    bankName: supplier.bankName ?? undefined,
    bankAccountType: supplier.bankAccountType ?? undefined,
    bankAccountNumber: supplier.bankAccountNumber ?? undefined,
    notes: supplier.notes ?? undefined,
    issuerId: supplier.issuerId,
  };
}
