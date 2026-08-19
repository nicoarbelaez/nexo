import type { Document, Prisma } from '@/generated/prisma';
import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import { documentDetailInclude } from '@/modules/documents/repositories/document/document-read-repository';
import { assertDocumentDelegate } from '@/modules/documents/repositories/assert-document-delegate';
import { createDocumentItemRows } from '@/modules/documents/repositories/document/create-document-item-rows';
import type { DocumentItemCreateRow } from '@/modules/documents/lib/build-nested-document-data';
import { persistPaymentPlan } from '@/modules/documents/lib/payment-plan/resolve-payment-plan';
import type { PaymentPlanInput } from '@/modules/documents/schemas/payment-plan';
import type { DocumentWithRelations } from '@/modules/documents/mappers/document-mapper';

export type DocumentCreateData = Omit<
  Prisma.DocumentUncheckedCreateInput,
  'items' | 'paymentColumns' | 'paymentRows'
> & {
  itemRows: DocumentItemCreateRow[];
  paymentPlan?: PaymentPlanInput;
};

export type DocumentUpdateReplaceData = Omit<
  Prisma.DocumentUncheckedUpdateInput,
  'items' | 'paymentColumns' | 'paymentRows'
> & {
  itemRows: DocumentItemCreateRow[];
  paymentPlan?: PaymentPlanInput;
};

/**
 * Every write here MUST run inside a `withActor()` transaction opened by the
 * caller (the service layer) — this class never opens its own transaction.
 * `db` is that transaction's client, so every statement issued through it
 * lands under the same `set_config('app.user_id', ...)` stamp and the same
 * `document`-family CHECK constraints (design §11.4).
 */
export class DocumentWriteRepository {
  constructor(private readonly db: ActorTx) {
    assertDocumentDelegate(this.db);
  }

  async createWithChildren(data: DocumentCreateData): Promise<DocumentWithRelations> {
    const { itemRows, paymentPlan, ...documentData } = data;
    const created = await this.db.document.create({ data: documentData });
    await createDocumentItemRows(this.db, created.id, itemRows);
    await persistPaymentPlan(this.db, created.id, paymentPlan);
    return this.db.document.findUniqueOrThrow({
      where: { id: created.id },
      include: documentDetailInclude,
    });
  }

  async updateDraftReplaceChildren(
    id: string,
    data: DocumentUpdateReplaceData,
  ): Promise<DocumentWithRelations> {
    const { itemRows, paymentPlan, ...documentData } = data;
    await this.db.documentItem.deleteMany({ where: { documentId: id } });
    await this.db.documentSection.deleteMany({ where: { documentId: id } });
    // Cascades to document_payment_cell (onDelete: Cascade on both FKs).
    await this.db.documentPaymentColumn.deleteMany({ where: { documentId: id } });
    await this.db.documentPaymentRow.deleteMany({ where: { documentId: id } });
    await this.db.document.update({ where: { id }, data: documentData });
    await createDocumentItemRows(this.db, id, itemRows);
    await persistPaymentPlan(this.db, id, paymentPlan);
    return this.db.document.findUniqueOrThrow({
      where: { id },
      include: documentDetailInclude,
    });
  }

  update(
    id: string,
    data: Prisma.DocumentUncheckedUpdateInput,
  ): Promise<DocumentWithRelations> {
    return this.db.document.update({
      where: { id },
      data,
      include: documentDetailInclude,
    });
  }

  softDelete(input: { id: string; at?: Date }): Promise<Document> {
    return this.db.document.update({
      where: { id: input.id },
      data: { deletedAt: input.at ?? new Date() },
    });
  }

  restore(id: string): Promise<Document> {
    return this.db.document.update({
      where: { id },
      data: { deletedAt: null },
    });
  }
}
