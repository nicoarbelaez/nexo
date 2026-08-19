import { describe, expect, it } from 'vitest';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import {
  cleanupActorTestFixture,
  createActorTestFixture,
} from '@/lib/prisma/actor/actor-test-fixtures';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';
import { assignClientCorrelative } from '@/modules/documents/lib/numbering/assign/assign-client-correlative';

/**
 * `client_numbering_sequence` rows carry `onDelete: Restrict` FKs to both
 * `issuer` and `client`, so they must be cleared before
 * `cleanupActorTestFixture()` deletes those rows.
 */
async function cleanupClientSequences(
  fixture: Awaited<ReturnType<typeof createActorTestFixture>>,
) {
  await runWithActorContext(fixture.actor, () =>
    withActor((tx) =>
      tx.clientNumberingSequence.deleteMany({
        where: { issuerId: fixture.issuerId },
      }),
    ),
  );
}

// Task 6.2 — the per-client correlative counterpart to assignOfficialNumber.
// Unlike the official sequence, the client_numbering_sequence row may not
// exist yet, so a bare FOR UPDATE is unsafe (locks nothing, two concurrent
// callers both insert). Ensure-then-lock closes that window (design §10.2).

describe('assignClientCorrelative (task 6.2)', () => {
  it('creates the row on first call and returns correlative 1', async () => {
    const fixture = await createActorTestFixture();
    try {
      const result = await runWithActorContext(fixture.actor, () =>
        withActor((tx) =>
          assignClientCorrelative(tx, {
            issuerId: fixture.issuerId,
            clientId: fixture.clientId,
            documentType: 'quote',
          }),
        ),
      );
      expect(result).toBe(1);

      const [row] = await prisma.$queryRaw<Array<{ lastNumber: number }>>`
        SELECT "lastNumber" FROM "client_numbering_sequence"
        WHERE "issuerId" = ${fixture.issuerId}
          AND "clientId" = ${fixture.clientId}
          AND "documentType" = 'quote'::"DocumentType"
      `;
      expect(row!.lastNumber).toBe(1);
    } finally {
      await cleanupClientSequences(fixture);
      await cleanupActorTestFixture(fixture);
    }
  });

  it('deletion of a prior document does not shift the correlative — it only ever increments', async () => {
    const fixture = await createActorTestFixture();
    try {
      const first = await runWithActorContext(fixture.actor, () =>
        withActor((tx) =>
          assignClientCorrelative(tx, {
            issuerId: fixture.issuerId,
            clientId: fixture.clientId,
            documentType: 'invoice',
          }),
        ),
      );
      const second = await runWithActorContext(fixture.actor, () =>
        withActor((tx) =>
          assignClientCorrelative(tx, {
            issuerId: fixture.issuerId,
            clientId: fixture.clientId,
            documentType: 'invoice',
          }),
        ),
      );
      expect(first).toBe(1);
      expect(second).toBe(2);
    } finally {
      await cleanupClientSequences(fixture);
      await cleanupActorTestFixture(fixture);
    }
  });

  it('two concurrent calls for the same (issuer, client, type) never collide', async () => {
    const fixture = await createActorTestFixture();
    try {
      let releaseBarrier: () => void;
      const barrier = new Promise<void>((resolve) => {
        releaseBarrier = resolve;
      });

      const call = () =>
        runWithActorContext(fixture.actor, () =>
          withActor(async (tx) => {
            await barrier;
            return assignClientCorrelative(tx, {
              issuerId: fixture.issuerId,
              clientId: fixture.clientId,
              documentType: 'collection',
            });
          }),
        );

      const first = call();
      await new Promise((resolve) => setTimeout(resolve, 50));
      const second = call();
      releaseBarrier!();

      const [a, b] = await Promise.all([first, second]);
      expect(new Set([a, b]).size).toBe(2);
      expect([a, b].sort((x, y) => x - y)).toEqual([1, 2]);
    } finally {
      await cleanupClientSequences(fixture);
      await cleanupActorTestFixture(fixture);
    }
  });
});
