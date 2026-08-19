import { randomUUID } from 'node:crypto';

import { afterEach, describe, expect, it } from 'vitest';

import { runWithActorContext } from '@/lib/prisma/actor/actor-context';
import {
  cleanupActorTestFixture,
  createActorTestFixture,
} from '@/lib/prisma/actor/actor-test-fixtures';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma/prisma';
import { issueDocument } from '@/modules/documents/services/document/issue-document';
import { DocumentConflictError } from '@/modules/documents/services/document/document-errors';

type Fixture = Awaited<ReturnType<typeof createActorTestFixture>>;

async function createDraftDocument(
  fixture: Fixture,
  type: 'quote' | 'invoice' | 'collection',
  overrides: Partial<{ status: 'draft' | 'sent' | 'issued' }> = {},
) {
  // `document_numbering_fields_coherent` requires the four numbering
  // columns to move together — a non-draft fixture row must set them all.
  const issued = overrides.status && overrides.status !== 'draft';
  return runWithActorContext(fixture.actor, () =>
    withActor((tx) =>
      tx.document.create({
        data: {
          issuerId: fixture.issuerId,
          ownerUserId: fixture.userId,
          clientId: fixture.clientId,
          type,
          status: overrides.status ?? 'draft',
          title: 'Test document',
          issueDate: new Date('2026-08-18T00:00:00.000Z'),
          currencyCode: 'COP',
          ...(issued
            ? {
                prefix: 'X',
                number: 999,
                clientSequenceNumber: 1,
                issuedAt: new Date(),
              }
            : {}),
        },
      }),
    ),
  );
}

async function createNumberingSequence(
  fixture: Fixture,
  type: 'quote' | 'invoice' | 'collection',
  prefix: string,
  lastNumber = 0,
) {
  await runWithActorContext(fixture.actor, () =>
    withActor((tx) =>
      tx.numberingSequence.create({
        data: { issuerId: fixture.issuerId, documentType: type, prefix, lastNumber },
      }),
    ),
  );
}

async function cleanup(fixture: Fixture) {
  await runWithActorContext(fixture.actor, () =>
    withActor(async (tx) => {
      await tx.domainEvent.deleteMany({ where: { issuerId: fixture.issuerId } });
      await tx.document.deleteMany({ where: { issuerId: fixture.issuerId } });
      await tx.clientNumberingSequence.deleteMany({
        where: { issuerId: fixture.issuerId },
      });
      await tx.numberingSequence.deleteMany({ where: { issuerId: fixture.issuerId } });
    }),
  );
  await cleanupActorTestFixture(fixture);
}

describe('issueDocument (task 6.3)', () => {
  let fixture: Fixture | undefined;

  afterEach(async () => {
    if (fixture) await cleanup(fixture);
    fixture = undefined;
  });

  it('stamps number/prefix/clientSequenceNumber/issuedAt together and moves quote draft -> sent', async () => {
    fixture = await createActorTestFixture();
    const prefix = `Q${randomUUID().slice(0, 4)}`;
    await createNumberingSequence(fixture, 'quote', prefix, 5);
    const draft = await createDraftDocument(fixture, 'quote');

    const issued = await runWithActorContext(fixture.actor, () =>
      issueDocument({ documentId: draft.id }),
    );

    expect(issued.status).toBe('sent');
    expect(issued.prefix).toBe(prefix);
    expect(issued.number).toBe(6);
    expect(issued.clientSequenceNumber).toBe(1);
    expect(issued.issuedAt).not.toBeNull();
    expect(issued.clientSnapshot).not.toBeNull();
  });

  it('moves invoice draft -> issued', async () => {
    fixture = await createActorTestFixture();
    await createNumberingSequence(fixture, 'invoice', 'F', 0);
    const draft = await createDraftDocument(fixture, 'invoice');

    const issued = await runWithActorContext(fixture.actor, () =>
      issueDocument({ documentId: draft.id }),
    );

    expect(issued.status).toBe('issued');
    expect(issued.number).toBe(1);
  });

  it('freezes the client snapshot from the CURRENT client row', async () => {
    fixture = await createActorTestFixture();
    await createNumberingSequence(fixture, 'quote', 'Q', 0);
    const draft = await createDraftDocument(fixture, 'quote');

    const issued = await runWithActorContext(fixture.actor, () =>
      issueDocument({ documentId: draft.id }),
    );

    expect(issued.clientSnapshot).toMatchObject({ displayName: 'WU-2 Test Client' });
  });

  it('rejects issuing a document that is not a draft', async () => {
    fixture = await createActorTestFixture();
    await createNumberingSequence(fixture, 'quote', 'Q', 0);
    const sent = await createDraftDocument(fixture, 'quote', { status: 'sent' });

    await expect(
      runWithActorContext(fixture.actor, () => issueDocument({ documentId: sent.id })),
    ).rejects.toBeInstanceOf(DocumentConflictError);
  });

  it('records a domain event for the issuance', async () => {
    fixture = await createActorTestFixture();
    await createNumberingSequence(fixture, 'invoice', 'F', 0);
    const draft = await createDraftDocument(fixture, 'invoice');

    const issued = await runWithActorContext(fixture.actor, () =>
      issueDocument({ documentId: draft.id }),
    );

    const events = await prisma.domainEvent.findMany({
      where: { entityType: 'document', entityId: issued.id },
    });
    expect(events).toHaveLength(1);
    expect(events[0]!.type).toBe('invoice.issued');
    expect(events[0]!.actorUserId).toBe(fixture.userId);
  });

  it('two concurrent issuances for the same (issuer, type) never collide', async () => {
    fixture = await createActorTestFixture();
    await createNumberingSequence(fixture, 'quote', 'Q', 100);
    const draftA = await createDraftDocument(fixture, 'quote');
    const draftB = await createDraftDocument(fixture, 'quote');

    const [a, b] = await Promise.all([
      runWithActorContext(fixture.actor, () => issueDocument({ documentId: draftA.id })),
      runWithActorContext(fixture.actor, () => issueDocument({ documentId: draftB.id })),
    ]);

    expect(new Set([a.number, b.number]).size).toBe(2);
    expect([a.number, b.number].sort((x, y) => x! - y!)).toEqual([101, 102]);
  });
});
