import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';
import { ClientRepository } from '@/modules/clients/repositories/client/client-repository';
import type { CreateClientInput } from '@/modules/clients/schemas/client';
import { ClientService } from '@/modules/clients/services/client/client-service';
import { ListClientsQuerySchema } from '@/modules/clients/schemas/client';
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

// INC-028: Nexo is not multi-tenant — the whole team shares one set of
// clients (round-1 decision: "by default everyone can see every client").
// `ownerUserId` is assignment metadata, not an access boundary. This test
// reproduces the live bug found via a two-browser-session manual walkthrough:
// a second, genuinely different user must see a client the first user
// created, not just their own.
describe('Client visibility is shared across users, not owner-scoped (INC-028)', () => {
  let creatorUserId: string;
  let readerUserId: string;
  let issuerId: string;
  let clientId: string;
  let service: ClientService;

  beforeEach(async () => {
    creatorUserId = `test-creator-${randomUUID()}`;
    readerUserId = `test-reader-${randomUUID()}`;
    service = new ClientService(new ClientRepository(), createFileStorage());

    await prisma.user.create({
      data: {
        id: creatorUserId,
        name: 'Creator User',
        email: `${creatorUserId}@example.test`,
      },
    });
    await prisma.user.create({
      data: {
        id: readerUserId,
        name: 'Reader User',
        email: `${readerUserId}@example.test`,
      },
    });

    const issuer = await runWithActorContext({ userId: creatorUserId }, () =>
      createIssuer(buildIssuerInput()),
    );
    issuerId = issuer.id;

    const dto = await runWithActorContext({ userId: creatorUserId }, () =>
      service.create(creatorUserId, buildClientInput({ issuerId })),
    );
    clientId = dto.id;
  });

  afterEach(async () => {
    await runWithActorContext({ userId: creatorUserId }, () =>
      withActor(async (tx) => {
        await tx.client.deleteMany({ where: { issuerId } });
        await tx.numberingSequence.deleteMany({ where: { issuerId } });
        await tx.issuer.delete({ where: { id: issuerId } });
      }),
    );
    await prisma.user.delete({ where: { id: creatorUserId } });
    await prisma.user.delete({ where: { id: readerUserId } });
  });

  it('a different user sees a client they did not create in the list', async () => {
    const page = await service.listPage(
      readerUserId,
      ListClientsQuerySchema.parse({}),
    );

    expect(page.data.map((c) => c.id)).toContain(clientId);
  });

  it('a different user can fetch a client by id they did not create', async () => {
    const dto = await service.get(readerUserId, clientId);

    expect(dto.id).toBe(clientId);
  });
});
