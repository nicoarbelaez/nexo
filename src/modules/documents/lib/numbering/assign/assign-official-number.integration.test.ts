import { randomUUID } from 'node:crypto';

import { afterEach, describe, expect, it } from 'vitest';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import {
  cleanupActorTestFixture,
  createActorTestFixture,
} from '@/lib/prisma/actor/actor-test-fixtures';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';
import { assignOfficialNumber } from '@/modules/documents/lib/numbering/assign/assign-official-number';

// Task 6.2/6.13 — app-layer counterpart to WU-2's DB-trigger-level proof
// (numbering-concurrency.integration.test.ts). That test proves the
// database backstop works; THIS test proves the application code actually
// uses the row-locking discipline correctly, not just relying on the
// backstop to save it.

describe('assignOfficialNumber (task 6.2)', () => {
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

  it('advances last_number by 1 and returns the new number + prefix', async () => {
    fixture = await createActorTestFixture();
    const prefix = `T${randomUUID().slice(0, 4)}`;

    await runWithActorContext(fixture.actor, () =>
      withActor((tx) =>
        tx.numberingSequence.create({
          data: {
            issuerId: fixture!.issuerId,
            documentType: 'quote',
            prefix,
            lastNumber: 5,
          },
        }),
      ),
    );

    const result = await runWithActorContext(fixture.actor, () =>
      withActor((tx) =>
        assignOfficialNumber(tx, {
          issuerId: fixture!.issuerId,
          documentType: 'quote',
        }),
      ),
    );

    expect(result).toEqual({ prefix, number: 6 });

    const [row] = await prisma.$queryRaw<Array<{ lastNumber: number }>>`
      SELECT "lastNumber" FROM "numbering_sequence"
      WHERE "issuerId" = ${fixture.issuerId} AND "documentType" = 'quote'::"DocumentType"
    `;
    expect(row!.lastNumber).toBe(6);
  });

  it('throws when no numbering_sequence row exists for (issuer, type)', async () => {
    fixture = await createActorTestFixture();

    await expect(
      runWithActorContext(fixture.actor, () =>
        withActor((tx) =>
          assignOfficialNumber(tx, {
            issuerId: fixture!.issuerId,
            documentType: 'invoice',
          }),
        ),
      ),
    ).rejects.toThrow();
  });

  it('two concurrent calls for the same (issuer, type) never collide — lastNumber advances by exactly 2', async () => {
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

    const call = () =>
      runWithActorContext(fixture!.actor, () =>
        withActor(async (tx) => {
          await barrier;
          return assignOfficialNumber(tx, {
            issuerId: fixture!.issuerId,
            documentType: 'invoice',
          });
        }),
      );

    const first = call();
    await new Promise((resolve) => setTimeout(resolve, 50));
    const second = call();
    releaseBarrier!();

    const [a, b] = await Promise.all([first, second]);

    expect(new Set([a.number, b.number]).size).toBe(2);
    expect([a.number, b.number].sort((x, y) => x - y)).toEqual([11, 12]);

    const [final] = await prisma.$queryRaw<Array<{ lastNumber: number }>>`
      SELECT "lastNumber" FROM "numbering_sequence"
      WHERE "issuerId" = ${fixture.issuerId} AND "documentType" = 'invoice'::"DocumentType"
    `;
    expect(final!.lastNumber).toBe(12);
  });
});
