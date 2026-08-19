import { randomUUID } from 'node:crypto';

import { afterEach, describe, expect, it } from 'vitest';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import {
  cleanupActorTestFixture,
  createActorTestFixture,
} from '@/lib/prisma/actor/actor-test-fixtures';
import { MissingActorError } from '@/lib/prisma/actor/missing-actor-error';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';

// Real-connection integration tests (task 2.9 / 2.10). These need the
// docker Postgres from `pnpm db:up` with migration
// `20260819010157_audit_triggers_and_constraints` applied.

describe('withActor() — audit attribution (task 2.9)', () => {
  let fixture: Awaited<ReturnType<typeof createActorTestFixture>> | undefined;

  afterEach(async () => {
    if (fixture) await cleanupActorTestFixture(fixture);
    fixture = undefined;
  });

  it('a write via withActor() produces an audit_log row with the correct actor', async () => {
    fixture = await createActorTestFixture();
    const newDisplayName = `Renamed ${randomUUID()}`;

    await runWithActorContext(fixture.actor, () =>
      withActor((tx) =>
        tx.client.update({
          where: { id: fixture!.clientId },
          data: { displayName: newDisplayName },
        }),
      ),
    );

    const rows = await prisma.$queryRaw<Array<{ actorUserId: string | null; action: string }>>`
      SELECT "actorUserId", "action" FROM "audit_log"
      WHERE "entityType" = 'client' AND "entityId" = ${fixture.clientId}
        AND "action" = 'UPDATE'
      ORDER BY "createdAt" DESC LIMIT 1
    `;

    expect(rows).toHaveLength(1);
    expect(rows[0]!.actorUserId).toBe(fixture.userId);
  });
});

describe('withActor() — missing actor (task 2.10)', () => {
  let fixture: Awaited<ReturnType<typeof createActorTestFixture>> | undefined;

  afterEach(async () => {
    if (fixture) await cleanupActorTestFixture(fixture);
    fixture = undefined;
  });

  it('throws MissingActorError when withActor() is called outside actor context', async () => {
    await expect(withActor((tx) => tx.client.findMany())).rejects.toThrow(MissingActorError);
  });

  it('throws MissingActorError for a direct model write outside withActor()', async () => {
    fixture = await createActorTestFixture();

    await expect(
      prisma.client.update({
        where: { id: fixture.clientId },
        data: { displayName: 'bypassing withActor' },
      }),
    ).rejects.toThrow(MissingActorError);
  });

  it('a raw-SQL write bypassing the app produces an audit_log row with a NULL actor', async () => {
    fixture = await createActorTestFixture();
    const rawName = `Raw SQL ${randomUUID()}`;

    // Bypasses both the Prisma extension (no `model` on $executeRaw) and
    // withActor() (no set_config call) — simulates a write from psql/an
    // ops script, per D8: the DB must never refuse this, only mark it NULL.
    await prisma.$executeRaw`
      UPDATE "client" SET "displayName" = ${rawName}, "updatedAt" = now()
      WHERE "id" = ${fixture.clientId}
    `;

    const rows = await prisma.$queryRaw<Array<{ actorUserId: string | null }>>`
      SELECT "actorUserId" FROM "audit_log"
      WHERE "entityType" = 'client' AND "entityId" = ${fixture.clientId}
        AND "action" = 'UPDATE'
      ORDER BY "createdAt" DESC LIMIT 1
    `;

    expect(rows).toHaveLength(1);
    expect(rows[0]!.actorUserId).toBeNull();
  });
});
