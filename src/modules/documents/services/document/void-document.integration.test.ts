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
import { voidDocument } from '@/modules/documents/services/document/void-document';
import {
  DocumentConflictError,
  DocumentValidationError,
} from '@/modules/documents/services/document/document-errors';

type Fixture = Awaited<ReturnType<typeof createActorTestFixture>>;

async function createDraftInvoice(fixture: Fixture) {
  return runWithActorContext(fixture.actor, () =>
    withActor(async (tx) => {
      const doc = await tx.document.create({
        data: {
          issuerId: fixture.issuerId,
          ownerUserId: fixture.userId,
          clientId: fixture.clientId,
          type: 'invoice',
          status: 'draft',
          title: 'Invoice under test',
          issueDate: new Date('2026-08-18T00:00:00.000Z'),
          currencyCode: 'COP',
        },
      });
      // `voidDocument()` also stamps the `invoice` extension row, so the
      // fixture must create it too — the full invoice module isn't built
      // in this batch (WU-6a is document-core only), but the extension row
      // is still required for the composite FK to be satisfiable.
      await tx.invoice.create({ data: { documentId: doc.id, type: 'invoice' } });
      return doc;
    }),
  );
}

async function createDraftQuote(fixture: Fixture) {
  return runWithActorContext(fixture.actor, () =>
    withActor((tx) =>
      tx.document.create({
        data: {
          issuerId: fixture.issuerId,
          ownerUserId: fixture.userId,
          clientId: fixture.clientId,
          type: 'quote',
          status: 'draft',
          title: 'Quote under test',
          issueDate: new Date('2026-08-18T00:00:00.000Z'),
          currencyCode: 'COP',
        },
      }),
    ),
  );
}

async function createNumberingSequence(
  fixture: Fixture,
  type: 'quote' | 'invoice' | 'collection',
  prefix: string,
) {
  await runWithActorContext(fixture.actor, () =>
    withActor((tx) =>
      tx.numberingSequence.create({
        data: { issuerId: fixture.issuerId, documentType: type, prefix, lastNumber: 0 },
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

describe('voidDocument (task 6.4 — burn-on-void)', () => {
  let fixture: Fixture | undefined;

  afterEach(async () => {
    if (fixture) await cleanup(fixture);
    fixture = undefined;
  });

  it('moves an issued invoice to voided WITHOUT touching number/prefix/clientSequenceNumber', async () => {
    fixture = await createActorTestFixture();
    await createNumberingSequence(fixture, 'invoice', `F${randomUUID().slice(0, 4)}`);
    const draft = await createDraftInvoice(fixture);
    const issued = await runWithActorContext(fixture.actor, () =>
      issueDocument({ documentId: draft.id }),
    );

    const voided = await runWithActorContext(fixture.actor, () =>
      voidDocument({ documentId: issued.id, voidReason: 'Cliente canceló' }),
    );

    expect(voided.status).toBe('voided');
    expect(voided.number).toBe(issued.number);
    expect(voided.prefix).toBe(issued.prefix);
    expect(voided.clientSequenceNumber).toBe(issued.clientSequenceNumber);
  });

  it('does not rewind the sequence — the next issuance keeps advancing', async () => {
    fixture = await createActorTestFixture();
    const prefix = `F${randomUUID().slice(0, 4)}`;
    await createNumberingSequence(fixture, 'invoice', prefix);
    const draftA = await createDraftInvoice(fixture);
    const issuedA = await runWithActorContext(fixture.actor, () =>
      issueDocument({ documentId: draftA.id }),
    );
    await runWithActorContext(fixture.actor, () =>
      voidDocument({ documentId: issuedA.id }),
    );

    const draftB = await createDraftInvoice(fixture);
    const issuedB = await runWithActorContext(fixture.actor, () =>
      issueDocument({ documentId: draftB.id }),
    );

    expect(issuedB.number).toBe(issuedA.number! + 1);
  });

  it('rejects voiding a draft', async () => {
    fixture = await createActorTestFixture();
    const draft = await createDraftInvoice(fixture);

    await expect(
      runWithActorContext(fixture.actor, () => voidDocument({ documentId: draft.id })),
    ).rejects.toBeInstanceOf(DocumentConflictError);
  });

  it('rejects voiding a non-invoice document', async () => {
    fixture = await createActorTestFixture();
    await createNumberingSequence(fixture, 'quote', 'Q');
    const draft = await createDraftQuote(fixture);
    const issued = await runWithActorContext(fixture.actor, () =>
      issueDocument({ documentId: draft.id }),
    );

    await expect(
      runWithActorContext(fixture.actor, () => voidDocument({ documentId: issued.id })),
    ).rejects.toBeInstanceOf(DocumentValidationError);
  });

  it('rejects voiding an already-voided invoice', async () => {
    fixture = await createActorTestFixture();
    await createNumberingSequence(fixture, 'invoice', `F${randomUUID().slice(0, 4)}`);
    const draft = await createDraftInvoice(fixture);
    const issued = await runWithActorContext(fixture.actor, () =>
      issueDocument({ documentId: draft.id }),
    );
    await runWithActorContext(fixture.actor, () =>
      voidDocument({ documentId: issued.id }),
    );

    await expect(
      runWithActorContext(fixture.actor, () => voidDocument({ documentId: issued.id })),
    ).rejects.toBeInstanceOf(DocumentConflictError);
  });

  it('records an invoice.voided domain event', async () => {
    fixture = await createActorTestFixture();
    await createNumberingSequence(fixture, 'invoice', `F${randomUUID().slice(0, 4)}`);
    const draft = await createDraftInvoice(fixture);
    const issued = await runWithActorContext(fixture.actor, () =>
      issueDocument({ documentId: draft.id }),
    );

    await runWithActorContext(fixture.actor, () =>
      voidDocument({ documentId: issued.id, voidReason: 'Error de digitación' }),
    );

    const events = await prisma.domainEvent.findMany({
      where: { entityType: 'invoice', entityId: issued.id },
    });
    expect(events).toHaveLength(1);
    expect(events[0]!.type).toBe('invoice.voided');
  });
});
