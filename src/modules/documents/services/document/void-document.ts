import type { Document } from '@/generated/prisma';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { DocumentIssueRepository } from '@/modules/documents/repositories/document/document-issue-repository';
import { recordDomainEvent } from '@/shared/events/record-domain-event';

export type VoidDocumentInput = {
  documentId: string;
  voidReason?: string;
};

/**
 * Burn-on-void (design §10.3, spec "Voiding burns the number"). `number`,
 * `prefix` and `clientSequenceNumber` are NEVER touched — only `status`
 * moves to `voided`. Nothing decrements `numbering_sequence.last_number`.
 *
 * Restricted to invoices: only `invoice` carries `voidedAt`/`voidReason`
 * (design §8) and only `'invoice.voided'` exists in the closed
 * `DomainEventType` union — voiding a quote/collection is out of scope
 * until the design extends that union.
 */
export async function voidDocument(input: VoidDocumentInput): Promise<Document> {
  return withActor(async (tx) => {
    const issueRepo = new DocumentIssueRepository(tx);
    const doc = await issueRepo.requireIssuedInvoiceForVoid(input.documentId);

    const updated = await issueRepo.stampVoid(doc.id);
    await tx.invoice.update({
      where: { documentId: doc.id },
      data: { voidedAt: new Date(), voidReason: input.voidReason ?? null },
    });

    await recordDomainEvent(tx, {
      type: 'invoice.voided',
      entityType: 'invoice',
      entityId: doc.id,
      issuerId: doc.issuerId,
      payload: { voidReason: input.voidReason ?? null },
    });

    return updated;
  });
}
