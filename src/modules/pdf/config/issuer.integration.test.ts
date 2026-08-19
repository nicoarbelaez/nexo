import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';
import {
  IssuerNotFoundError,
  resolveIssuerForDocument,
} from '@/modules/pdf/config/issuer';

describe('resolveIssuerForDocument (integration)', () => {
  let userId: string;
  let issuerId: string;
  let clientId: string;
  let documentId: string;

  beforeEach(async () => {
    userId = `test-user-${randomUUID()}`;
    await prisma.user.create({
      data: { id: userId, name: 'PDF Issuer Test User', email: `${userId}@example.test` },
    });

    const created = await runWithActorContext({ userId }, () =>
      withActor(async (tx) => {
        const issuer = await tx.issuer.create({
          data: {
            legalName: 'Acme SAS',
            taxIdType: 'nit',
            taxIdNumber: randomUUID().slice(0, 10),
            taxIdDv: '5',
            email: 'facturacion@acme.test',
            phone: '+57 300 0000000',
            website: 'https://acme.test',
            addressLine: 'Calle 1 # 2-3',
            city: 'Cali',
            defaultCurrencyCode: 'COP',
            signatureImageUrl: '/pdf/firma.png',
            signatureNote: 'No obligado a facturar electrónicamente',
          },
        });
        const client = await tx.client.create({
          data: {
            issuerId: issuer.id,
            ownerUserId: userId,
            kind: 'company',
            displayName: 'Cliente de prueba',
            taxIdType: 'nit',
            taxIdNumber: randomUUID().slice(0, 10),
            defaultCurrencyCode: 'COP',
          },
        });
        const document = await tx.document.create({
          data: {
            issuerId: issuer.id,
            ownerUserId: userId,
            clientId: client.id,
            type: 'quote',
            title: 'Cotización de prueba',
            currencyCode: 'COP',
          },
        });
        return { issuerId: issuer.id, clientId: client.id, documentId: document.id };
      }),
    );
    issuerId = created.issuerId;
    clientId = created.clientId;
    documentId = created.documentId;
  });

  afterEach(async () => {
    await runWithActorContext({ userId }, () =>
      withActor(async (tx) => {
        await tx.document.delete({ where: { id: documentId } });
        await tx.client.delete({ where: { id: clientId } });
        await tx.issuer.delete({ where: { id: issuerId } });
      }),
    );
    await prisma.user.delete({ where: { id: userId } });
  });

  it('resolves the real issuer that owns the document, validated by IssuerSchema', async () => {
    const issuer = await resolveIssuerForDocument(documentId);

    expect(issuer.name).toBe('Acme SAS');
    expect(issuer.document).toMatch(/^NIT .+-5$/);
    expect(issuer.email).toBe('facturacion@acme.test');
    expect(issuer.phone).toBe('+57 300 0000000');
    expect(issuer.website).toBe('https://acme.test');
    expect(issuer.address).toContain('Calle 1 # 2-3');
    expect(issuer.signature).toEqual({
      imageUrl: '/pdf/firma.png',
      note: 'No obligado a facturar electrónicamente',
    });
  });

  it('throws IssuerNotFoundError for a document that does not exist', async () => {
    await expect(resolveIssuerForDocument('nonexistent-doc-id')).rejects.toBeInstanceOf(
      IssuerNotFoundError,
    );
  });
});
