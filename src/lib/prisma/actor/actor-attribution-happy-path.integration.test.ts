import { randomUUID } from 'node:crypto';

import { afterEach, describe, expect, it } from 'vitest';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import {
  cleanupActorTestFixture,
  createActorTestFixture,
} from '@/lib/prisma/actor/actor-test-fixtures';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';

// Task 2.16 — realistic create -> edit -> issue flow, entirely through
// withActor() (no raw-SQL bypass anywhere in this file, unlike the
// deliberate-bypass tests in with-actor/document-soft-delete/
// payment-allocation-guard). Asserts zero NULL-actor audit_log rows for
// every entity this flow touches — the outcome-level guarantee design
// §11.4 layer 3 describes. issue-document.ts itself is WU-6 scope; here
// the numbering stamp is done inline through withActor() to keep the
// assertion meaningful without depending on unbuilt service code.

describe('actor attribution across create -> edit -> issue (task 2.16)', () => {
  let fixture: Awaited<ReturnType<typeof createActorTestFixture>> | undefined;
  let documentId: string | undefined;

  afterEach(async () => {
    if (fixture) {
      await runWithActorContext(fixture.actor, () =>
        withActor(async (tx) => {
          if (documentId) await tx.document.delete({ where: { id: documentId } });
        }),
      );
      await cleanupActorTestFixture(fixture);
    }
    fixture = undefined;
    documentId = undefined;
  });

  it('produces zero NULL-actor audit_log rows for the whole flow', async () => {
    fixture = await createActorTestFixture(); // create: issuer + client

    // create: document draft
    const doc = await runWithActorContext(fixture.actor, () =>
      withActor((tx) =>
        tx.document.create({
          data: {
            issuerId: fixture!.issuerId,
            ownerUserId: fixture!.userId,
            clientId: fixture!.clientId,
            type: 'quote',
            currencyCode: 'COP',
            title: `WU-2 happy-path quote ${randomUUID()}`,
          },
        }),
      ),
    );
    documentId = doc.id;

    // edit: draft title change
    await runWithActorContext(fixture.actor, () =>
      withActor((tx) =>
        tx.document.update({
          where: { id: doc.id },
          data: { concept: 'Updated concept' },
        }),
      ),
    );

    // issue: stamp numbering fields through withActor() (not raw SQL)
    await runWithActorContext(fixture.actor, () =>
      withActor((tx) =>
        tx.document.update({
          where: { id: doc.id },
          data: {
            status: 'sent',
            number: 1,
            prefix: 'H',
            clientSequenceNumber: 1,
            issuedAt: new Date(),
          },
        }),
      ),
    );

    const rows = await prisma.$queryRaw<Array<{ entityType: string; nullActor: boolean }>>`
      SELECT "entityType", ("actorUserId" IS NULL) AS "nullActor"
      FROM "audit_log"
      WHERE "entityType" IN ('issuer', 'client', 'document')
        AND "entityId" IN (${fixture.issuerId}, ${fixture.clientId}, ${doc.id})
    `;

    expect(rows.length).toBeGreaterThan(0);
    const withNullActor = rows.filter((row) => row.nullActor);
    expect(withNullActor).toHaveLength(0);
  });
});
