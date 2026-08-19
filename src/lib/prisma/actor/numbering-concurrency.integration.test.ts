import { randomUUID } from 'node:crypto';

import { afterEach, describe, expect, it } from 'vitest';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import {
  cleanupActorTestFixture,
  createActorTestFixture,
} from '@/lib/prisma/actor/actor-test-fixtures';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';

// Task 2.11 — real two-connection concurrency test for the
// `SELECT ... FOR UPDATE` numbering pattern (design §10.2). Not mocked:
// a mocked test proves nothing about row locking.

async function issueNextNumber(
  actor: { userId: string },
  issuerId: string,
  documentType: 'quote' | 'invoice' | 'collection',
  barrier: Promise<void>,
) {
  return runWithActorContext(actor, () =>
    withActor(async (tx) => {
      const [seq] = await tx.$queryRaw<Array<{ id: string; lastNumber: number }>>`
        SELECT id, "lastNumber" FROM "numbering_sequence"
        WHERE "issuerId" = ${issuerId} AND "documentType" = ${documentType}::"DocumentType"
        FOR UPDATE
      `;
      if (!seq) throw new Error('numbering_sequence row missing');

      // Force both transactions to hold the lock for a moment before
      // advancing, so a broken (non-locking) implementation would race.
      await barrier;

      const nextNumber = seq.lastNumber + 1;
      await tx.numberingSequence.update({
        where: { id: seq.id },
        data: { lastNumber: nextNumber },
      });
      return nextNumber;
    }),
  );
}

describe('numbering_sequence concurrency (task 2.11)', () => {
  let fixture: Awaited<ReturnType<typeof createActorTestFixture>> | undefined;

  afterEach(async () => {
    if (fixture) {
      await runWithActorContext(fixture.actor, () =>
        withActor((tx) =>
          tx.numberingSequence.deleteMany({
            where: { issuerId: fixture!.issuerId },
          }),
        ),
      );
      await cleanupActorTestFixture(fixture);
    }
    fixture = undefined;
  });

  it('two concurrent issuances for the same (issuer, type) never collide', async () => {
    fixture = await createActorTestFixture();

    await runWithActorContext(fixture.actor, () =>
      withActor((tx) =>
        tx.numberingSequence.create({
          data: {
            issuerId: fixture!.issuerId,
            documentType: 'invoice',
            prefix: `T${randomUUID().slice(0, 4)}`,
            lastNumber: 10,
          },
        }),
      ),
    );

    let releaseBarrier: () => void;
    const barrier = new Promise<void>((resolve) => {
      releaseBarrier = resolve;
    });

    const first = issueNextNumber(fixture.actor, fixture.issuerId, 'invoice', barrier);
    // Give the first transaction a chance to acquire FOR UPDATE first.
    await new Promise((resolve) => setTimeout(resolve, 50));
    const second = issueNextNumber(fixture.actor, fixture.issuerId, 'invoice', barrier);
    releaseBarrier!();

    const [numberA, numberB] = await Promise.all([first, second]);

    expect(new Set([numberA, numberB]).size).toBe(2);
    expect([numberA, numberB].sort()).toEqual([11, 12]);

    const [final] = await prisma.$queryRaw<Array<{ lastNumber: number }>>`
      SELECT "lastNumber" FROM "numbering_sequence"
      WHERE "issuerId" = ${fixture.issuerId} AND "documentType" = 'invoice'::"DocumentType"
    `;
    expect(final!.lastNumber).toBe(12);
  });
});
