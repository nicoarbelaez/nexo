import { randomUUID } from 'node:crypto';

import { afterEach, describe, expect, it } from 'vitest';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import {
  cleanupActorTestFixture,
  createActorTestFixture,
} from '@/lib/prisma/actor/actor-test-fixtures';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';

// Task 2.12 — `document_soft_delete_drafts_only` CHECK (D4/D5) and the
// NULL-distinct coexistence of soft-deleted drafts.

async function createDraftDocument(
  actor: { userId: string },
  fixture: { issuerId: string; clientId: string; userId: string },
) {
  return runWithActorContext(actor, () =>
    withActor((tx) =>
      tx.document.create({
        data: {
          issuerId: fixture.issuerId,
          ownerUserId: fixture.userId,
          clientId: fixture.clientId,
          type: 'invoice',
          currencyCode: 'COP',
          title: `WU-2 test document ${randomUUID()}`,
        },
      }),
    ),
  );
}

describe('document soft-delete CHECK constraints (task 2.12)', () => {
  let fixture: Awaited<ReturnType<typeof createActorTestFixture>> | undefined;
  const documentIds: string[] = [];

  afterEach(async () => {
    if (fixture) {
      await runWithActorContext(fixture.actor, () =>
        withActor((tx) => tx.document.deleteMany({ where: { id: { in: documentIds } } })),
      );
      await cleanupActorTestFixture(fixture);
    }
    documentIds.length = 0;
    fixture = undefined;
  });

  it('rejects soft-deleting an issued (numbered) document', async () => {
    fixture = await createActorTestFixture();
    const draft = await createDraftDocument(fixture.actor, fixture);
    documentIds.push(draft.id);

    // Stamp numbering fields directly to simulate an issued document —
    // issue-document.ts is WU-6 scope; this test only exercises the CHECK.
    await prisma.$executeRaw`
      UPDATE "document"
      SET "status" = 'issued', "number" = 1, "prefix" = 'T',
          "clientSequenceNumber" = 1, "issuedAt" = now()
      WHERE "id" = ${draft.id}
    `;

    await expect(
      prisma.$executeRaw`
        UPDATE "document" SET "deletedAt" = now() WHERE "id" = ${draft.id}
      `,
    ).rejects.toThrow(/document_soft_delete_drafts_only/);
  });

  it('allows soft-deleting a draft, and a soft-deleted draft never collides with a later numbered document', async () => {
    fixture = await createActorTestFixture();
    const draft = await createDraftDocument(fixture.actor, fixture);
    documentIds.push(draft.id);

    await prisma.$executeRaw`
      UPDATE "document" SET "deletedAt" = now() WHERE "id" = ${draft.id}
    `;
    const [deleted] = await prisma.$queryRaw<
      Array<{ deletedAt: Date | null; number: number | null }>
    >`SELECT "deletedAt", "number" FROM "document" WHERE "id" = ${draft.id}`;
    expect(deleted!.deletedAt).not.toBeNull();
    expect(deleted!.number).toBeNull();

    // A second, later document numbered 1 for the same (issuer, type) must
    // not collide with the soft-deleted, unnumbered draft above.
    const second = await createDraftDocument(fixture.actor, fixture);
    documentIds.push(second.id);
    await expect(
      prisma.$executeRaw`
        UPDATE "document"
        SET "status" = 'issued', "number" = 1, "prefix" = 'T',
            "clientSequenceNumber" = 1, "issuedAt" = now()
        WHERE "id" = ${second.id}
      `,
    ).resolves.toBeDefined();
  });
});
