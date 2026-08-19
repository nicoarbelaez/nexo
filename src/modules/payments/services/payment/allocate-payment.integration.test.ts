import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';
import { allocatePayment } from '@/modules/payments/services/payment/allocate-payment';
import {
  DocumentOverAllocatedError,
  PaymentOverAllocatedError,
} from '@/modules/payments/services/payment/payment-errors';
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

describe('allocatePayment — over-allocation guard (integration)', () => {
  let userId: string;
  let issuerId: string;
  let clientId: string;
  let documentIds: string[];
  let paymentIds: string[];
  let supplierIds: string[];

  beforeEach(async () => {
    userId = `test-user-${randomUUID()}`;
    documentIds = [];
    paymentIds = [];
    supplierIds = [];
    await prisma.user.create({
      data: { id: userId, name: 'Payment Test User', email: `${userId}@example.test` },
    });
    const issuer = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    issuerId = issuer.id;

    await runWithActorContext({ userId }, () =>
      withActor(async (tx) => {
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
        clientId = client.id;
      }),
    );
  });

  afterEach(async () => {
    await runWithActorContext({ userId }, () =>
      withActor(async (tx) => {
        for (const paymentId of paymentIds) {
          await tx.paymentAllocation.deleteMany({ where: { paymentId } });
          await tx.payment.delete({ where: { id: paymentId } });
        }
        for (const documentId of documentIds) {
          await tx.document.delete({ where: { id: documentId } });
        }
        for (const supplierId of supplierIds) {
          await tx.supplier.delete({ where: { id: supplierId } });
        }
        await tx.client.delete({ where: { id: clientId } });
        await tx.numberingSequence.deleteMany({ where: { issuerId } });
        await tx.issuer.delete({ where: { id: issuerId } });
      }),
    );
    await prisma.user.delete({ where: { id: userId } });
  });

  async function createDocument(total: string): Promise<string> {
    return runWithActorContext({ userId }, () =>
      withActor(async (tx) => {
        const doc = await tx.document.create({
          data: {
            issuerId,
            ownerUserId: userId,
            clientId,
            type: 'invoice',
            status: 'draft',
            title: `Test Invoice ${randomUUID()}`,
            currencyCode: 'COP',
            total,
          },
        });
        documentIds.push(doc.id);
        return doc.id;
      }),
    );
  }

  async function createPayment(input: {
    amount: string;
    direction?: 'inbound' | 'outbound';
  }): Promise<string> {
    return runWithActorContext({ userId }, () =>
      withActor(async (tx) => {
        const payment = await tx.payment.create({
          data: {
            issuerId,
            ownerUserId: userId,
            direction: input.direction ?? 'inbound',
            clientId: input.direction === 'outbound' ? undefined : clientId,
            paidAt: new Date('2026-08-18'),
            amount: input.amount,
            currencyCode: 'COP',
            method: 'cash',
          },
        });
        paymentIds.push(payment.id);
        return payment.id;
      }),
    );
  }

  it('rejects allocation exceeding the payment amount', async () => {
    const paymentId = await createPayment({ amount: '500' });
    const documentId = await createDocument('1000');

    await expect(
      runWithActorContext({ userId }, () =>
        allocatePayment({ paymentId, documentId, amount: '600' }),
      ),
    ).rejects.toBeInstanceOf(PaymentOverAllocatedError);
  });

  it('rejects allocation exceeding the document balance', async () => {
    const paymentId = await createPayment({ amount: '1000' });
    const documentId = await createDocument('100');

    await expect(
      runWithActorContext({ userId }, () =>
        allocatePayment({ paymentId, documentId, amount: '150' }),
      ),
    ).rejects.toBeInstanceOf(DocumentOverAllocatedError);
  });

  it('supports a partial payment leaving a remaining balance', async () => {
    const paymentId = await createPayment({ amount: '1000' });
    const documentId = await createDocument('1000');

    const allocation = await runWithActorContext({ userId }, () =>
      allocatePayment({ paymentId, documentId, amount: '400' }),
    );
    expect(allocation.amount).toBe('400.0000');

    const [documentAgg, paymentAgg] = await Promise.all([
      prisma.paymentAllocation.aggregate({
        where: { documentId },
        _sum: { amount: true },
      }),
      prisma.paymentAllocation.aggregate({
        where: { paymentId },
        _sum: { amount: true },
      }),
    ]);
    expect(documentAgg._sum.amount?.toString()).toBe('400');
    expect(paymentAgg._sum.amount?.toString()).toBe('400');
    // Document balance = total (1000) - allocated (400) = 600, still open.
    // Payment itself is not yet fully allocated (400 of 1000).
  });

  it('allows one payment to cover two documents (300/200 split)', async () => {
    const paymentId = await createPayment({ amount: '500' });
    const documentA = await createDocument('300');
    const documentB = await createDocument('200');

    await runWithActorContext({ userId }, () =>
      allocatePayment({ paymentId, documentId: documentA, amount: '300' }),
    );
    await runWithActorContext({ userId }, () =>
      allocatePayment({ paymentId, documentId: documentB, amount: '200' }),
    );

    const paymentAgg = await prisma.paymentAllocation.aggregate({
      where: { paymentId },
      _sum: { amount: true },
    });
    expect(paymentAgg._sum.amount?.toString()).toBe('500');
  });

  it('a payment with zero allocations is a valid unapplied advance', async () => {
    const paymentId = await createPayment({ amount: '1000' });

    const payment = await prisma.payment.findUniqueOrThrow({
      where: { id: paymentId },
      include: { allocations: true },
    });
    expect(payment.allocations).toHaveLength(0);
    expect(payment.amount.toString()).toBe('1000');
  });

});
