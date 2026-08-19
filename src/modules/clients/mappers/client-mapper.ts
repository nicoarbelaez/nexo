import type { Client } from '@/generated/prisma';
import { formatTaxIdDisplay } from '@/modules/clients/lib/tax-id/normalize-tax-id';
import { validateTaxId } from '@/modules/clients/lib/tax-id/validate-tax-id';
import type {
  CreateClientInput,
  UpdateClientInput,
} from '@/modules/clients/schemas/client';

export type ClientDto = {
  id: string;
  issuerId: string;
  kind: Client['kind'];
  displayName: string;
  legalName: string | null;
  tradeName: string | null;
  primaryContactName: string | null;
  taxIdType: Client['taxIdType'];
  taxIdNumber: string;
  taxIdDv: string | null;
  taxIdDisplay: string;
  email: string | null;
  phone: string | null;
  website: string | null;
  logoUrl: string | null;
  addressLine: string | null;
  city: string | null;
  region: string | null;
  postalCode: string | null;
  country: string;
  status: Client['status'];
  notes: string | null;
  defaultCurrencyCode: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export function toClientDto(client: Client): ClientDto {
  return {
    id: client.id,
    issuerId: client.issuerId,
    kind: client.kind,
    displayName: client.displayName,
    legalName: client.legalName,
    tradeName: client.tradeName,
    primaryContactName: client.primaryContactName,
    taxIdType: client.taxIdType,
    taxIdNumber: client.taxIdNumber,
    taxIdDv: client.taxIdDv,
    taxIdDisplay: formatTaxIdDisplay(client.taxIdNumber, client.taxIdDv),
    email: client.email,
    phone: client.phone,
    website: client.website,
    logoUrl: client.logoUrl,
    addressLine: client.addressLine,
    city: client.city,
    region: client.region,
    postalCode: client.postalCode,
    country: client.country,
    status: client.status,
    notes: client.notes,
    defaultCurrencyCode: client.defaultCurrencyCode,
    createdAt: client.createdAt.toISOString(),
    updatedAt: client.updatedAt.toISOString(),
    deletedAt: client.deletedAt?.toISOString() ?? null,
  };
}

export function resolveTaxFields(input: {
  taxIdType: CreateClientInput['taxIdType'];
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

export function pickClientUpdateData(
  input: UpdateClientInput,
): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  const keys = [
    'kind',
    'displayName',
    'legalName',
    'tradeName',
    'primaryContactName',
    'email',
    'phone',
    'website',
    'addressLine',
    'city',
    'region',
    'postalCode',
    'country',
    'status',
    'notes',
    'defaultCurrencyCode',
  ] as const;

  for (const key of keys) {
    if (input[key] !== undefined) {
      data[key] = input[key];
    }
  }
  return data;
}
