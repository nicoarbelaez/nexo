import type { Document } from '@/generated/prisma';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { assignClientCorrelative } from '@/modules/documents/lib/numbering/assign/assign-client-correlative';
import { assignOfficialNumber } from '@/modules/documents/lib/numbering/assign/assign-official-number';
import { buildClientSnapshot } from '@/modules/documents/mappers/client-snapshot';
import { DocumentIssueRepository, issuedStatusFor } from '@/modules/documents/repositories/document/document-issue-repository';
import { recordDomainEvent } from '@/shared/events/record-domain-event';
import type { DomainEventType } from '@/shared/events/domain-event-type';

export type IssueDocumentInput = {
  documentId: string;
};

const ISSUED_EVENT_BY_TYPE: Record<Document['type'], DomainEventType> = {
  quote: 'quote.sent',
  invoice: 'invoice.issued',
  collection: 'collection.issued',
};

/**
 * Locks the official + client numbering sequences (in that order), freezes
 * the client snapshot, and stamps `prefix`/`number`/`clientSequenceNumber`/
 * `issuedAt`/`status` together — the only write path that moves a document
 * out of `draft` (design §10.2, spec "Concurrency-safe numbering").
 */
export async function issueDocument(input: IssueDocumentInput): Promise<Document> {
  return withActor(async (tx) => {
    const issueRepo = new DocumentIssueRepository(tx);
    const doc = await issueRepo.requireDraftForIssuance(input.documentId);

    // Lock order: official sequence FIRST, client sequence SECOND, always —
    // this is what makes deadlock between the two sequences structurally
    // impossible, not merely unlikely.
    const { prefix, number } = await assignOfficialNumber(tx, {
      issuerId: doc.issuerId,
      documentType: doc.type,
    });
    const clientSequenceNumber = await assignClientCorrelative(tx, {
      issuerId: doc.issuerId,
      clientId: doc.clientId,
      documentType: doc.type,
    });

    const client = await tx.client.findUniqueOrThrow({ where: { id: doc.clientId } });
    const issuedAt = new Date();

    const updated = await issueRepo.stampIssuance(doc.id, {
      prefix,
      number,
      clientSequenceNumber,
      status: issuedStatusFor(doc.type),
      issuedAt,
      issueDate: doc.issueDate ?? issuedAt,
      clientSnapshot: buildClientSnapshot(client),
    });

    await recordDomainEvent(tx, {
      type: ISSUED_EVENT_BY_TYPE[doc.type],
      entityType: 'document',
      entityId: doc.id,
      issuerId: doc.issuerId,
      payload: { prefix, number },
    });

    return updated;
  }, { timeout: 15_000 });
}
