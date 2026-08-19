import { describe, expect, it } from 'vitest';

import type { Client } from '@/generated/prisma';
import { buildClientSnapshot } from '@/modules/documents/mappers/client-snapshot';

describe('buildClientSnapshot', () => {
  it('copies identity fields from the client', () => {
    const client = {
      displayName: 'Acme',
      legalName: 'Acme Corp SAS',
      tradeName: 'Acme',
      primaryContactName: 'Juanito',
      taxIdType: 'nit',
      taxIdNumber: '900123456',
      taxIdDv: '8',
      email: 'contacto@acme.example',
      phone: '3001234567',
      addressLine: 'Calle 123 # 45-67',
      city: 'Bogotá',
      region: 'Cundinamarca',
      postalCode: '110111',
      country: 'CO',
    } as Client;

    expect(buildClientSnapshot(client)).toMatchObject({
      displayName: 'Acme',
      taxIdNumber: '900123456',
      taxIdDv: '8',
      city: 'Bogotá',
      country: 'CO',
    });
  });
});
