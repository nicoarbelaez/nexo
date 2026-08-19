import type { Document, DocumentStatus, Prisma } from '@/generated/prisma';
import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import { assertDocumentDelegate } from '@/modules/documents/repositories/assert-document-delegate';
import {
  DocumentConflictError,
  DocumentNotFoundError,
  DocumentValidationError,
} from '@/modules/documents/services/document/document-errors';

const ISSUED_STATUS_BY_TYPE: Record<Document['type'], DocumentStatus> = {
  quote: 'sent',
  invoice: 'issued',
  collection: 'issued',
};

export function issuedStatusFor(type: Document['type']): DocumentStatus {
  return ISSUED_STATUS_BY_TYPE[type];
}

/**
 * Reads/writes the `document` core row for the two locked, number-touching
 * transactions (`issueDocument()` / `voidDocument()`, tasks 6.3/6.4). MUST
 * be constructed with the transaction client opened by `withActor()` inside
 * those services — never the base `prisma` singleton.
 */
export class DocumentIssueRepository {
  constructor(private readonly db: ActorTx) {
    assertDocumentDelegate(this.db);
  }

  async requireDraftForIssuance(documentId: string): Promise<Document> {
    const doc = await this.db.document.findUnique({ where: { id: documentId } });
    if (!doc || doc.deletedAt) throw new DocumentNotFoundError();
    if (doc.status !== 'draft') {
      throw new DocumentConflictError(
        'Solo se puede emitir un documento en borrador',
      );
    }
    return doc;
  }

  stampIssuance(
    documentId: string,
    data: {
      prefix: string;
      number: number;
      clientSequenceNumber: number;
      status: DocumentStatus;
      issuedAt: Date;
      issueDate: Date;
      clientSnapshot: Prisma.InputJsonValue;
    },
  ): Promise<Document> {
    return this.db.document.update({
      where: { id: documentId },
      data,
    });
  }

  async requireIssuedInvoiceForVoid(documentId: string): Promise<Document> {
    const doc = await this.db.document.findUnique({ where: { id: documentId } });
    if (!doc || doc.deletedAt) throw new DocumentNotFoundError();
    if (doc.type !== 'invoice') {
      throw new DocumentValidationError('Solo las facturas se pueden anular');
    }
    if (doc.status !== 'issued' || doc.number == null) {
      throw new DocumentConflictError(
        'Solo se puede anular una factura ya emitida',
      );
    }
    return doc;
  }

  /** `number`/`prefix`/`clientSequenceNumber` are NOT touched — burn-on-void (D4/design §10.3). */
  stampVoid(documentId: string): Promise<Document> {
    return this.db.document.update({
      where: { id: documentId },
      data: { status: 'voided' },
    });
  }
}
