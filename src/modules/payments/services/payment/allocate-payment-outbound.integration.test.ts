import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';
import { allocatePayment } from '@/modules/payments/services/payment/allocate-payment';
import { createIssuer } from '@/modules/issuers/services/issuer/create-issuer';
import type { CreateIssuerInput } from '@/modules/issuers/schemas/issuer/issuer-schema';

function buildIssuerInput(overrides: Partial<CreateIssuerInput> = {}): CreateIssuerInput {
  return {
    legalName: `Test Issuer ${randomUUID()}`,
    taxIdType: 'nit',
    taxIdNumber: randomUUID().slice(0, 10),
    country: 'CO',
    defaultCurrencyCode: 'COP',
    isDefault: false,
    ...overrides,
  };
}

// Split from allocate-payment.integration.test.ts (250-line cap, AGENTS.md).
describe('allocatePayment — outbound payment to a supplier (integration)', () => {
  let userId: string;
  let issuerId: string;
  let supplierId: string;
  let documentId: string;
  let paymentId: string;

  beforeEach(async () => {
    userId = `test-user-${randomUUID()}`;
    await prisma.user.create({
      data: { id: userId, name: 'Payment Outbound Test User', email: `${userId}@example.test` },
    });
    const issuer = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    issuerId = issuer.id;

    await runWithActorContext({ userId }, () =>
      withActor(async (tx) => {
        const supplier = await tx.supplier.create({
          data: {
            issuerId,
            ownerUserId: userId,
            kind: 'company',
            displayName: `Test Supplier ${randomUUID()}`,
            taxIdType: 'nit',
            taxIdNumber: randomUUID().slice(0, 10),
          },
        });
        supplierId = supplier.id;

        const client = await tx.client.create({
          data: {
            issuerId,
            ownerUserId: userId,
            kind: 'company',
            displayName: `Test Client ${randomUUID()}`,
            taxIdType: 'nit',
            taxIdNumber: randomUUID().slice(0, 10),
            defaultCurrencyCode: 'COP',
          },
        });
        const doc = await tx.document.create({
          data: {
            issuerId,
            ownerUserId: userId,
            clientId: client.id,
            type: 'invoice',
            status: 'draft',
            title: `Test Invoice ${randomUUID()}`,
            currencyCode: 'COP',
            total: '250',
          },
        });
        documentId = doc.id;

        const payment = await tx.payment.create({
          data: {
            issuerId,
            ownerUserId: userId,
            direction: 'outbound',
            supplierId,
            paidAt: new Date('2026-08-18'),
            amount: '250',
            currencyCode: 'COP',
            method: 'bank_transfer',
          },
        });
        paymentId = payment.id;
      }),
    );
  });

  afterEach(async () => {
    await runWithActorContext({ userId }, () =>
      withActor(async (tx) => {
        await tx.paymentAllocation.deleteMany({ where: { paymentId } });
        await tx.payment.delete({ where: { id: paymentId } });
        await tx.document.delete({ where: { id: documentId } });
        await tx.client.deleteMany({ where: { issuerId } });
        await tx.supplier.delete({ where: { id: supplierId } });
        await tx.numberingSequence.deleteMany({ where: { issuerId } });
        await tx.issuer.delete({ where: { id: issuerId } });
      }),
    );
    await prisma.user.delete({ where: { id: userId } });
  });

  it('records and allocates an outbound payment to a supplier', async () => {
    const allocation = await runWithActorContext({ userId }, () =>
      allocatePayment({ paymentId, documentId, amount: '250' }),
    );
    expect(allocation.amount).toBe('250.0000');

    const payment = await prisma.payment.findUniqueOrThrow({
      where: { id: paymentId },
    });
    expect(payment.direction).toBe('outbound');
    expect(payment.supplierId).toBe(supplierId);
    expect(payment.clientId).toBeNull();
  });
});
