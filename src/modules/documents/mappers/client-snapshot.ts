import type { Client } from '@/generated/prisma';
import type { ClientSnapshot } from '@/modules/documents/schemas/client-snapshot/client-snapshot-schema';

export type { ClientSnapshot } from '@/modules/documents/schemas/client-snapshot/client-snapshot-schema';

/**
 * Freezes a `Client` row into the immutable shape stored on
 * `document.clientSnapshot`. Called ONLY from `issueDocument()` — never on a
 * draft save (design §7.2).
 */
export function buildClientSnapshot(client: Client): ClientSnapshot {
  return {
    displayName: client.displayName,
    legalName: client.legalName,
    tradeName: client.tradeName,
    primaryContactName: client.primaryContactName,
    taxIdType: client.taxIdType,
    taxIdNumber: client.taxIdNumber,
    taxIdDv: client.taxIdDv,
    email: client.email,
    phone: client.phone,
    addressLine: client.addressLine,
    city: client.city,
    region: client.region,
    postalCode: client.postalCode,
    country: client.country,
  };
}
