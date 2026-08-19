import type { Issuer } from '@/modules/issuers/lib/issuers-api';
import type { CreateIssuerFormValues } from '@/modules/issuers/schemas/issuer/issuer-schema';

export function defaultsFromIssuer(issuer?: Issuer | null): CreateIssuerFormValues {
  if (!issuer) {
    return {
      legalName: '',
      taxIdType: 'nit',
      taxIdNumber: '',
      country: 'CO',
      defaultCurrencyCode: 'COP',
      isDefault: false,
    };
  }

  return {
    legalName: issuer.legalName,
    tradeName: issuer.tradeName ?? undefined,
    taxIdType: issuer.taxIdType,
    taxIdNumber: issuer.taxIdNumber,
    taxIdDv: issuer.taxIdDv ?? undefined,
    email: issuer.email ?? undefined,
    phone: issuer.phone ?? undefined,
    website: issuer.website ?? undefined,
    addressLine: issuer.addressLine ?? undefined,
    city: issuer.city ?? undefined,
    region: issuer.region ?? undefined,
    postalCode: issuer.postalCode ?? undefined,
    country: issuer.country,
    defaultCurrencyCode: issuer.defaultCurrencyCode,
    isDefault: issuer.isDefault,
  };
}
