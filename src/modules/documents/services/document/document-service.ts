import type { Client, DocumentStatus } from '@/generated/prisma';
import { buildNestedDocumentData } from '@/modules/documents/lib/build-nested-document-data';
import {
  createDocumentVersion,
  duplicateDocument,
} from '@/modules/documents/lib/document/document-clone';
import { mergeDraftInput } from '@/modules/documents/lib/document/merge-draft-input';
import { canTransition } from '@/modules/documents/lib/status/can-transition';
import type { DocumentListDto } from '@/modules/documents/mappers/document-list/document-list-mapper';
import {
  toDocumentDto,
  type DocumentDto,
  type DocumentWithRelations,
} from '@/modules/documents/mappers/document-mapper';
import type { DocumentRepository } from '@/modules/documents/repositories/document/document-repository';
import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import type {
  CreateDocumentInput,
  ListDocumentsQuery,
  UpdateDocumentInput,
} from '@/modules/documents/schemas/document/document';
import { listDocumentsPage } from '@/modules/documents/services/document/document-list-query';
import {
  DocumentConflictError,
  DocumentNotFoundError,
  DocumentValidationError,
} from '@/modules/documents/services/document/document-errors';
import { genericTransitionEventType } from '@/modules/documents/services/document/generic-transition-event-type';
import { recordDomainEvent } from '@/shared/events/record-domain-event';
import type { PaginatedResult } from '@/shared/pagination/pagination-result';

export {
  DocumentConflictError,
  DocumentNotFoundError,
  DocumentValidationError,
} from '@/modules/documents/services/document/document-errors';

export type DocumentClientLookup = {
  findAliveById(ownerUserId: string, id: string): Promise<Client | null>;
};

/**
 * Generic document-core CRUD + non-issuance status transitions. Issuance
 * (`draft -> sent/issued`) and voiding go through `issueDocument()` /
 * `voidDocument()` (tasks 6.3/6.4) — NOT through this service, because both
 * are locked, number-touching transactions. `number`/`prefix`/
 * `clientSequenceNumber`/`issuedAt` are NEVER set here (spec: "Number
 * assigned only at issuance").
 */
export class DocumentService {
  constructor(
    private readonly repository: DocumentRepository,
    private readonly clientLookup: DocumentClientLookup,
  ) {}

  /**
   * `afterCreate` runs inside the SAME actor transaction as the document
   * write — the per-type extension-table hook (task 6.12). Only quotes use
   * it today; invoice/collection-account extension writes will pass their
   * own hook once those app-layer modules exist.
   */
  async create(
    ownerUserId: string,
    input: CreateDocumentInput,
    afterCreate?: (tx: ActorTx, documentId: string) => Promise<void>,
  ): Promise<DocumentDto> {
    await this.requireClient(ownerUserId, input.clientId);
    const { totals, children } = buildNestedDocumentData(input);
    const created = await this.repository.createWithChildren(
      {
        issuerId: input.issuerId,
        ownerUserId,
        clientId: input.clientId,
        type: input.type,
        version: 1,
        status: 'draft',
        title: input.title,
        concept: input.concept ?? null,
        city: input.city ?? null,
        issueDate: input.issueDate,
        validUntil: input.validUntil ?? null,
        currencyCode: input.currencyCode,
        subtotal: totals.subtotal,
        discountTotal: totals.discountTotal,
        taxTotal: totals.taxTotal,
        withholdingTotal: totals.withholdingTotal,
        total: totals.total,
        itemRows: children.itemRows,
        sections: children.sections,
        paymentPlan: input.paymentPlan,
      },
      afterCreate,
    );
    return toDocumentDto(created);
  }

  listPage(
    ownerUserId: string,
    query: ListDocumentsQuery,
  ): Promise<PaginatedResult<DocumentListDto>> {
    return listDocumentsPage(this.repository, ownerUserId, query);
  }

  async get(ownerUserId: string, id: string): Promise<DocumentDto> {
    return toDocumentDto(await this.requireAlive(ownerUserId, id));
  }

  async update(
    ownerUserId: string,
    id: string,
    input: UpdateDocumentInput,
  ): Promise<DocumentDto> {
    const existing = await this.requireAlive(ownerUserId, id);
    if (existing.status !== 'draft') {
      throw new DocumentConflictError(
        'Debes crear una nueva versión para editar este documento',
      );
    }
    const merged = mergeDraftInput(existing, input);
    const { totals, children } = buildNestedDocumentData(merged);
    const updated = await this.repository.updateDraftReplaceChildren(id, {
      clientId: merged.clientId,
      title: merged.title,
      concept: merged.concept ?? null,
      city: merged.city ?? null,
      issueDate: merged.issueDate,
      validUntil: merged.validUntil ?? null,
      currencyCode: merged.currencyCode,
      subtotal: totals.subtotal,
      discountTotal: totals.discountTotal,
      taxTotal: totals.taxTotal,
      withholdingTotal: totals.withholdingTotal,
      total: totals.total,
      itemRows: children.itemRows,
      sections: children.sections,
      paymentPlan: merged.paymentPlan,
    });
    return toDocumentDto(updated);
  }

  /**
   * Generic, non-numbering transitions ONLY (`canTransition`) — e.g.
   * `sent -> accepted/rejected/expired`. Rejects `issued`/`sent`/`voided`
   * targets, which MUST go through `issueDocument()`/`voidDocument()`.
   */
  async transitionStatus(
    ownerUserId: string,
    id: string,
    status: DocumentStatus,
  ): Promise<DocumentDto> {
    const existing = await this.requireAlive(ownerUserId, id);
    if (!canTransition(existing.status, status)) {
      throw new DocumentConflictError(
        `No se puede cambiar de ${existing.status} a ${status}`,
      );
    }
    const eventType = genericTransitionEventType(existing.type, status);
    const updated = await this.repository.runInTransaction(async (repo, tx) => {
      const row = await repo.update(id, { status });
      if (eventType) {
        await recordDomainEvent(tx, {
          type: eventType,
          entityType: 'document',
          entityId: id,
          issuerId: existing.issuerId,
          payload: { from: existing.status, to: status },
        });
      }
      return row;
    });
    return toDocumentDto(updated);
  }

  async softDelete(ownerUserId: string, id: string): Promise<DocumentDto> {
    const existing = await this.requireAlive(ownerUserId, id);
    if (existing.status !== 'draft') {
      throw new DocumentValidationError('Solo se pueden eliminar borradores');
    }
    const deleted = await this.repository.softDelete({ id });
    return toDocumentDto({ ...existing, ...deleted });
  }

  async restore(ownerUserId: string, id: string): Promise<DocumentDto> {
    const existing = await this.repository.findByIdIncludingDeleted(
      ownerUserId,
      id,
    );
    if (!existing?.deletedAt) throw new DocumentNotFoundError();
    const restored = await this.repository.restore(id);
    return toDocumentDto({ ...existing, ...restored, deletedAt: null });
  }

  async duplicate(ownerUserId: string, id: string): Promise<DocumentDto> {
    const source = await this.requireAlive(ownerUserId, id);
    return duplicateDocument({
      ownerUserId,
      source,
      create: (owner, input) => this.create(owner, input),
    });
  }

  async createVersion(ownerUserId: string, id: string): Promise<DocumentDto> {
    const source = await this.requireAlive(ownerUserId, id);
    if (source.status === 'draft') {
      throw new DocumentConflictError(
        'Solo se puede versionar un documento que no sea borrador',
      );
    }
    return createDocumentVersion({
      ownerUserId,
      source,
      repository: this.repository,
    });
  }

  private async requireAlive(
    ownerUserId: string,
    id: string,
  ): Promise<DocumentWithRelations> {
    const row = await this.repository.findAliveById(ownerUserId, id);
    if (!row) throw new DocumentNotFoundError();
    return row;
  }

  private async requireClient(
    ownerUserId: string,
    clientId: string,
  ): Promise<Client> {
    const client = await this.clientLookup.findAliveById(ownerUserId, clientId);
    if (!client) {
      throw new DocumentValidationError('Cliente no encontrado');
    }
    return client;
  }
}
