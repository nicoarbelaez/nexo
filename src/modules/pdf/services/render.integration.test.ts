import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';
import { renderCollectionHTML, renderQuoteHTML } from '@/modules/pdf/services/render';
import { formatMoney } from '@/shared/money/format-money';

describe('render*HTML (integration) — per-document issuer resolution', () => {
  let userId: string;
  // Two issuers, one with a logo, one without — asserts resolution is
  // per-document, not a single global default.
  let issuerWithLogoId: string;
  let issuerNoLogoId: string;
  let clientId: string;
  let quoteDocumentId: string;
  let collectionDocumentId: string;

  beforeEach(async () => {
    userId = `test-user-${randomUUID()}`;
    await prisma.user.create({
      data: { id: userId, name: 'PDF Render Test User', email: `${userId}@example.test` },
    });

    const created = await runWithActorContext({ userId }, () =>
      withActor(async (tx) => {
        const issuerWithLogo = await tx.issuer.create({
          data: {
            legalName: 'Acme Con Logo SAS',
            taxIdType: 'nit',
            taxIdNumber: randomUUID().slice(0, 10),
            taxIdDv: '5',
            email: 'facturacion@acme-logo.test',
            phone: '+57 300 0000000',
            website: 'https://acme-logo.test',
            addressLine: 'Calle 1 # 2-3',
            city: 'Cali',
            defaultCurrencyCode: 'COP',
            logoUrl: 'https://cdn.example.test/acme-logo.png',
            signatureImageUrl: '/pdf/firma.png',
            signatureNote: 'No obligado a facturar electrónicamente',
          },
        });
        const issuerNoLogo = await tx.issuer.create({
          data: {
            legalName: 'Beta Sin Logo SAS',
            taxIdType: 'nit',
            taxIdNumber: randomUUID().slice(0, 10),
            taxIdDv: '3',
            email: 'facturacion@beta-nologo.test',
            phone: '+57 301 0000000',
            website: 'https://beta-nologo.test',
            addressLine: 'Calle 4 # 5-6',
            city: 'Bogotá',
            defaultCurrencyCode: 'COP',
            signatureImageUrl: '/pdf/firma.png',
            signatureNote: 'No obligado a facturar electrónicamente',
          },
        });
        const client = await tx.client.create({
          data: {
            issuerId: issuerWithLogo.id,
            ownerUserId: userId,
            kind: 'company',
            displayName: 'Cliente de prueba',
            taxIdType: 'nit',
            taxIdNumber: randomUUID().slice(0, 10),
            defaultCurrencyCode: 'COP',
          },
        });
        const quoteDocument = await tx.document.create({
          data: {
            issuerId: issuerWithLogo.id,
            ownerUserId: userId,
            clientId: client.id,
            type: 'quote',
            title: 'Cotización de prueba',
            currencyCode: 'COP',
          },
        });
        const collectionDocument = await tx.document.create({
          data: {
            issuerId: issuerNoLogo.id,
            ownerUserId: userId,
            clientId: client.id,
            type: 'collection',
            title: 'Cuenta de cobro de prueba',
            currencyCode: 'COP',
          },
        });
        return {
          issuerWithLogoId: issuerWithLogo.id,
          issuerNoLogoId: issuerNoLogo.id,
          clientId: client.id,
          quoteDocumentId: quoteDocument.id,
          collectionDocumentId: collectionDocument.id,
        };
      }),
    );
    issuerWithLogoId = created.issuerWithLogoId;
    issuerNoLogoId = created.issuerNoLogoId;
    clientId = created.clientId;
    quoteDocumentId = created.quoteDocumentId;
    collectionDocumentId = created.collectionDocumentId;
  });

  afterEach(async () => {
    await runWithActorContext({ userId }, () =>
      withActor(async (tx) => {
        await tx.document.delete({ where: { id: quoteDocumentId } });
        await tx.document.delete({ where: { id: collectionDocumentId } });
        await tx.client.delete({ where: { id: clientId } });
        await tx.issuer.delete({ where: { id: issuerWithLogoId } });
        await tx.issuer.delete({ where: { id: issuerNoLogoId } });
      }),
    );
    await prisma.user.delete({ where: { id: userId } });
  });

  it('renders a quote PDF HTML with the real per-document issuer (logo included) and formatted money', async () => {
    const html = await renderQuoteHTML({
      documentId: quoteDocumentId,
      quote: {
        number: 1,
        date: '23-06-2026',
        validUntil: '07-07-2026',
        city: 'Cali, Colombia',
        concept: 'Propuesta de prueba.',
      },
      client: {
        company: 'Cliente SAS',
        name: 'Cliente Nombre',
        taxId: '900.000.000-1',
        contact: 'Cliente Nombre',
      },
      billingInfo: {
        title: 'Inversión del proyecto',
        items: [{ concept: 'Servicio de prueba', cant: 1, unitPrice: 1_200_000 }],
      },
    });

    expect(html.length).toBeGreaterThan(0);
    expect(html).toContain('Acme Con Logo SAS');
    expect(html).toContain('https://cdn.example.test/acme-logo.png');
    expect(html).toContain(formatMoney(1_200_000));
  });

  it('renders a collection PDF HTML with the real per-document issuer (no logo -> bundled asset fallback)', async () => {
    const html = await renderCollectionHTML({
      documentId: collectionDocumentId,
      invoice: {
        number: 1,
        date: '28-04-2026',
        city: 'Cali, Colombia',
        concept: 'Cuenta de cobro de prueba.',
      },
      client: {
        company: 'Cliente SAS',
        name: 'Cliente Nombre',
        taxId: '900.000.000-1',
        contact: 'Cliente Nombre',
      },
      items: [{ desc: 'Primer pago', cant: 1, val: 8_385_000, payment: 4_635_000 }],
    });

    expect(html.length).toBeGreaterThan(0);
    expect(html).toContain('Beta Sin Logo SAS');
    expect(html).toContain(formatMoney(8_385_000));
    // No logo on this issuer — falls back to the bundled data-URL asset, not an empty src.
    expect(html).not.toContain('src=""');
  });

  it('falls back to the placeholder issuer when no documentId is provided', async () => {
    const html = await renderQuoteHTML({
      quote: {
        number: 1,
        date: '23-06-2026',
        validUntil: '07-07-2026',
        city: 'Cali, Colombia',
        concept: 'Propuesta sin documento real.',
      },
      client: {
        company: 'Cliente SAS',
        name: 'Cliente Nombre',
        taxId: '900.000.000-1',
        contact: 'Cliente Nombre',
      },
      billingInfo: {
        title: 'Inversión del proyecto',
        items: [{ concept: 'Servicio de prueba', cant: 1, unitPrice: 500_000 }],
      },
    });

    expect(html.length).toBeGreaterThan(0);
    expect(html).toContain('Emisor sin configurar');
  });
});
