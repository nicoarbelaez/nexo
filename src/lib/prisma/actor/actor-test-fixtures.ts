import { randomUUID } from 'node:crypto';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';

/**
 * Shared fixture builder for WU-2 integration tests (audit triggers, actor
 * enforcement, numbering concurrency, payment guard). Creates the minimal
 * graph a `document` row needs: a Better-Auth `user` (unaudited, created
 * directly), then `issuer`/`client` (audited — created through
 * `withActor()` so the fixture setup itself produces attributed audit
 * rows, proving the happy path before any test-specific assertion runs).
 */
export async function createActorTestFixture() {
  const userId = `test-user-${randomUUID()}`;
  await prisma.user.create({
    data: {
      id: userId,
      name: 'WU-2 Test User',
      email: `${userId}@example.test`,
    },
  });

  const actor = { userId };

  const { issuerId, clientId } = await runWithActorContext(actor, () =>
    withActor(async (tx) => {
      const issuer = await tx.issuer.create({
        data: {
          legalName: `WU-2 Test Issuer ${randomUUID()}`,
          taxIdNumber: randomUUID().slice(0, 10),
          defaultCurrencyCode: 'COP',
        },
      });
      const client = await tx.client.create({
        data: {
          issuerId: issuer.id,
          ownerUserId: userId,
          kind: 'company',
          displayName: 'WU-2 Test Client',
          taxIdType: 'nit',
          taxIdNumber: randomUUID().slice(0, 10),
          defaultCurrencyCode: 'COP',
        },
      });
      return { issuerId: issuer.id, clientId: client.id };
    }),
  );

  return { userId, actor, issuerId, clientId };
}

export async function cleanupActorTestFixture(fixture: {
  userId: string;
  actor: { userId: string };
  issuerId: string;
}) {
  // Children first (FK `onDelete: Restrict` everywhere) — document rows
  // created by individual tests are the caller's responsibility to remove
  // before calling this. `client`/`issuer` are audited models, so deletes
  // must go through `withActor()` like every other mutation.
  await runWithActorContext(fixture.actor, () =>
    withActor(async (tx) => {
      await tx.client.deleteMany({ where: { issuerId: fixture.issuerId } });
      await tx.issuer.delete({ where: { id: fixture.issuerId } });
    }),
  );
  await prisma.user.delete({ where: { id: fixture.userId } });
}
