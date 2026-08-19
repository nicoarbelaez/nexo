import { randomUUID } from 'node:crypto';

import { afterEach, describe, expect, it } from 'vitest';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import {
  cleanupActorTestFixture,
  createActorTestFixture,
} from '@/lib/prisma/actor/actor-test-fixtures';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';

// Task 2.13 — `payment_allocation_guard_fn()` DB-level backstop (D11).
// Exercised via raw inserts directly, bypassing any app-layer allocation
// service (WU-8 scope), to prove the DEFERRABLE INITIALLY DEFERRED
// constraint trigger rejects over-allocation at COMMIT, independent of
// application logic.

describe('payment_allocation_guard_fn() backstop (task 2.13)', () => {
  let fixture: Awaited<ReturnType<typeof createActorTestFixture>> | undefined;
  let documentId: string | undefined;
  let paymentId: string | undefined;

  afterEach(async () => {
    if (fixture) {
      await runWithActorContext(fixture.actor, () =>
        withActor(async (tx) => {
          if (paymentId) await tx.paymentAllocation.deleteMany({ where: { paymentId } });
          if (paymentId) await tx.payment.delete({ where: { id: paymentId } });
          if (documentId) await tx.document.delete({ where: { id: documentId } });
        }),
      );
      await cleanupActorTestFixture(fixture);
    }
    fixture = undefined;
    documentId = undefined;
    paymentId = undefined;
  });

  async function setupDocumentAndPayment(total: number, paymentAmount: number) {
    fixture = await createActorTestFixture();
    const doc = await runWithActorContext(fixture.actor, () =>
      withActor((tx) =>
        tx.document.create({
          data: {
            issuerId: fixture!.issuerId,
            ownerUserId: fixture!.userId,
            clientId: fixture!.clientId,
            type: 'invoice',
            currencyCode: 'COP',
            title: `WU-2 payment guard doc ${randomUUID()}`,
            total,
          },
        }),
      ),
    );
    documentId = doc.id;

    const payment = await runWithActorContext(fixture.actor, () =>
      withActor((tx) =>
        tx.payment.create({
          data: {
            issuerId: fixture!.issuerId,
            ownerUserId: fixture!.userId,
            direction: 'inbound',
            clientId: fixture!.clientId,
            paidAt: new Date(),
            amount: paymentAmount,
            currencyCode: 'COP',
            method: 'bank_transfer',
          },
        }),
      ),
    );
    paymentId = payment.id;
    return { documentId: doc.id, paymentId: payment.id };
  }

  it('rejects at COMMIT when allocations exceed the payment amount', async () => {
    const { documentId: docId, paymentId: payId } = await setupDocumentAndPayment(1000, 500);

    await expect(
      prisma.$transaction(async (tx) => {
        await tx.$executeRaw`
          INSERT INTO "payment_allocation" ("id", "paymentId", "documentId", "amount", "createdAt")
          VALUES (${`pa-${randomUUID()}`}, ${payId}, ${docId}, 600, now())
        `;
        // No error yet — the constraint trigger is DEFERRED. It only fires
        // at COMMIT, which happens implicitly when the callback resolves.
      }),
    ).rejects.toThrow(/over-allocated/);
  });

  it('rejects at COMMIT when allocations exceed the document balance', async () => {
    const { documentId: docId, paymentId: payId } = await setupDocumentAndPayment(100, 1000);

    await expect(
      prisma.$transaction(async (tx) => {
        await tx.$executeRaw`
          INSERT INTO "payment_allocation" ("id", "paymentId", "documentId", "amount", "createdAt")
          VALUES (${`pa-${randomUUID()}`}, ${payId}, ${docId}, 150, now())
        `;
      }),
    ).rejects.toThrow(/over-allocated/);
  });

  it('accepts a valid allocation within both caps', async () => {
    const { documentId: docId, paymentId: payId } = await setupDocumentAndPayment(1000, 500);

    await expect(
      prisma.$transaction(async (tx) => {
        await tx.$executeRaw`
          INSERT INTO "payment_allocation" ("id", "paymentId", "documentId", "amount", "createdAt")
          VALUES (${`pa-${randomUUID()}`}, ${payId}, ${docId}, 400, now())
        `;
      }),
    ).resolves.toBeUndefined();
  });
});
