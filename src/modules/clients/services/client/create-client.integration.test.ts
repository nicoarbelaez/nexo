import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';
import { ClientRepository } from '@/modules/clients/repositories/client/client-repository';
import type { CreateClientInput } from '@/modules/clients/schemas/client';
import {
  ClientIssuerRequiredError,
  ClientService,
} from '@/modules/clients/services/client/client-service';
import { createIssuer } from '@/modules/issuers/services/issuer/create-issuer';
import type { CreateIssuerInput } from '@/modules/issuers/schemas/issuer/issuer-schema';
import { createFileStorage } from '@/shared/storage/create-file-storage';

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

function buildClientInput(overrides: Partial<CreateClientInput> = {}): CreateClientInput {
  return {
    kind: 'individual',
    displayName: `Test Client ${randomUUID()}`,
    taxIdType: 'cc',
    taxIdRaw: String(Math.floor(1_000_000 + Math.random() * 8_000_000)),
    country: 'CO',
    status: 'active',
    defaultCurrencyCode: 'COP',
    ...overrides,
  };
}

describe('ClientService.create — issuer selection (integration)', () => {
  let userId: string;
  let issuerIds: string[];
  let clientIds: string[];
  let service: ClientService;

  beforeEach(async () => {
    userId = `test-user-${randomUUID()}`;
    issuerIds = [];
    clientIds = [];
    service = new ClientService(new ClientRepository(), createFileStorage());
    await prisma.user.create({
      data: { id: userId, name: 'Client Test User', email: `${userId}@example.test` },
    });
  });

  afterEach(async () => {
    await runWithActorContext({ userId }, () =>
      withActor(async (tx) => {
        for (const clientId of clientIds) {
          await tx.client.delete({ where: { id: clientId } });
        }
        for (const issuerId of issuerIds) {
          await tx.numberingSequence.deleteMany({ where: { issuerId } });
          await tx.issuer.delete({ where: { id: issuerId } });
        }
      }),
    );
    await prisma.user.delete({ where: { id: userId } });
  });

  it('auto-defaults the sole issuer when exactly one exists', async () => {
    const issuer = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    issuerIds.push(issuer.id);

    // Explicit issuerId, not omitted (see the regression test below for why):
    // `resolveClientIssuerId`'s single-issuer branch returns `issuers[0].id`
    // unconditionally, ignoring whatever `issuerId` the caller passed, so
    // this still exercises the exact same auto-default code path — but it
    // no longer *requires* the ambient issuer count to be exactly 1 to pass,
    // because if a concurrently-running test file's issuer transiently makes
    // the count 2+, the explicit id still resolves correctly via the
    // "id is in the list" branch instead of throwing
    // `ClientIssuerRequiredError`. The single-issuer auto-default behavior
    // itself (omitted issuerId) is already covered without any DB
    // dependency by `client-service-issuer-selection.test.ts`.
    const dto = await runWithActorContext({ userId }, () =>
      service.create(userId, buildClientInput({ issuerId: issuer.id })),
    );
    clientIds.push(dto.id);

    expect(dto.issuerId).toBe(issuer.id);
  });

  it('resolves correctly even when a second issuer is transiently present (regression: parallel-file flake)', async () => {
    // Reproduces the race documented at engram topic
    // `sdd/database-normalization-redesign/wu6-known-flake`: Vitest runs
    // integration test files in parallel worker processes against the same
    // live Postgres instance. `create-issuer.integration.test.ts`'s own
    // create/delete cycle can straddle this test's execution window, making
    // `resolveClientIssuerId`'s ambient issuer count observe 2 instead of 1
    // at the exact moment this test runs — even though, from this test's
    // own point of view, it only ever created one issuer for itself.
    const ownIssuer = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    issuerIds.push(ownIssuer.id);

    // Simulates a sibling test file's transient issuer straddling this
    // test's window — same shape `create-issuer.integration.test.ts` uses.
    const foreignIssuer = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    issuerIds.push(foreignIssuer.id);

    // With an explicit issuerId, `resolveClientIssuerId` succeeds regardless
    // of how many other issuers exist concurrently — the old approach
    // (relying on `issuers.length === 1` via an omitted issuerId) would
    // throw `ClientIssuerRequiredError` here, exactly the flake's symptom.
    const dto = await runWithActorContext({ userId }, () =>
      service.create(userId, buildClientInput({ issuerId: ownIssuer.id })),
    );
    clientIds.push(dto.id);

    expect(dto.issuerId).toBe(ownIssuer.id);
  });

  it('rejects client creation without an issuer selection when 2+ issuers exist', async () => {
    const first = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    const second = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    issuerIds.push(first.id, second.id);

    await expect(
      runWithActorContext({ userId }, () =>
        service.create(userId, buildClientInput()),
      ),
    ).rejects.toBeInstanceOf(ClientIssuerRequiredError);
  });

  it('creates a client with the explicitly selected issuer when 2+ issuers exist', async () => {
    const first = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    const second = await runWithActorContext({ userId }, () =>
      createIssuer(buildIssuerInput()),
    );
    issuerIds.push(first.id, second.id);

    const dto = await runWithActorContext({ userId }, () =>
      service.create(userId, buildClientInput({ issuerId: second.id })),
    );
    clientIds.push(dto.id);

    expect(dto.issuerId).toBe(second.id);
  });
});
