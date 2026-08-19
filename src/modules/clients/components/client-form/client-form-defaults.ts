import type { ClientDto } from '@/modules/clients/mappers/client-mapper';
import type { CreateClientFormValues } from '@/modules/clients/schemas/client';
import { normalizePhoneToE164 } from '@/shared/forms/e164-phone';

export function defaultsFromClient(client?: ClientDto | null): CreateClientFormValues {
  if (!client) {
    return {
      kind: 'company',
      displayName: '',
      taxIdType: 'nit',
      taxIdRaw: '',
      country: 'CO',
      status: 'active',
      defaultCurrencyCode: 'COP',
    };
  }

  return {
    kind: client.kind,
    displayName: client.displayName,
    legalName: client.legalName ?? undefined,
    tradeName: client.tradeName ?? undefined,
    primaryContactName: client.primaryContactName ?? undefined,
    taxIdType: client.taxIdType,
    taxIdRaw: client.taxIdDisplay,
    email: client.email ?? undefined,
    phone: client.phone ? (normalizePhoneToE164(client.phone) ?? client.phone) : undefined,
    website: client.website ?? undefined,
    addressLine: client.addressLine ?? undefined,
    city: client.city ?? undefined,
    region: client.region ?? undefined,
    postalCode: client.postalCode ?? undefined,
    country: client.country,
    status: client.status,
    notes: client.notes ?? undefined,
    defaultCurrencyCode: client.defaultCurrencyCode,
    issuerId: client.issuerId,
  };
}
