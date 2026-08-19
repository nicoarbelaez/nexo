import type { DocumentStatus } from '@/generated/prisma';
import type { DocumentListDto } from '@/modules/documents/mappers/document-list/document-list-mapper';
import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';
import {
  DocumentConflictError,
  DocumentService,
  DocumentValidationError,
} from '@/modules/documents/services/document/document-service';
import { getQuoteTemplate } from '@/modules/quotes/lib/quote/quote-templates';
import { resolveQuoteIssuerId } from '@/modules/quotes/services/resolve-quote-issuer';
import type {
  CreateQuoteInput,
  ListQuotesQuery,
  UpdateQuoteInput,
} from '@/modules/quotes/schemas/quote';
import type { PaginatedResult } from '@/shared/pagination/pagination-result';

export class QuoteService {
  constructor(private readonly documents: DocumentService) {}

  /**
   * Writes `document` (core) + `quote` (extension) atomically: the `quote`
   * row is created via `afterCreate`, which `DocumentService.create` runs
   * INSIDE the same `withActor()` transaction as the document write (task
   * 6.12) — never a second, separate transaction, so a `document` row can
   * never exist without its `quote` row or vice versa.
   */
  async create(
    ownerUserId: string,
    input: CreateQuoteInput,
  ): Promise<DocumentDto> {
    const issuerId = await resolveQuoteIssuerId(input.issuerId);
    return this.documents.create(
      ownerUserId,
      { ...input, issuerId, type: 'quote' },
      (tx, documentId) =>
        tx.quote.create({ data: { documentId, type: 'quote' } }).then(() => undefined),
    );
  }

  listPage(
    ownerUserId: string,
    query: ListQuotesQuery,
  ): Promise<PaginatedResult<DocumentListDto>> {
    return this.documents.listPage(ownerUserId, { ...query, type: 'quote' });
  }

  get(ownerUserId: string, id: string): Promise<DocumentDto> {
    return this.documents.get(ownerUserId, id);
  }

  update(
    ownerUserId: string,
    id: string,
    input: UpdateQuoteInput,
  ): Promise<DocumentDto> {
    return this.documents.update(ownerUserId, id, input);
  }

  transitionStatus(
    ownerUserId: string,
    id: string,
    status: DocumentStatus,
  ): Promise<DocumentDto> {
    return this.documents.transitionStatus(ownerUserId, id, status);
  }

  softDelete(ownerUserId: string, id: string): Promise<DocumentDto> {
    return this.documents.softDelete(ownerUserId, id);
  }

  restore(ownerUserId: string, id: string): Promise<DocumentDto> {
    return this.documents.restore(ownerUserId, id);
  }

  duplicate(ownerUserId: string, id: string): Promise<DocumentDto> {
    return this.documents.duplicate(ownerUserId, id);
  }

  createVersion(ownerUserId: string, id: string): Promise<DocumentDto> {
    return this.documents.createVersion(ownerUserId, id);
  }

  async applyTemplate(
    ownerUserId: string,
    id: string,
    templateId: string,
  ): Promise<DocumentDto> {
    const doc = await this.documents.get(ownerUserId, id);
    if (doc.type !== 'quote') {
      throw new DocumentValidationError('Solo aplica a cotizaciones');
    }
    if (doc.status !== 'draft') {
      throw new DocumentConflictError(
        'Solo se puede aplicar una plantilla a un borrador',
      );
    }
    const template = getQuoteTemplate(templateId);
    if (!template) {
      throw new DocumentValidationError('Plantilla no encontrada');
    }
    return this.documents.update(ownerUserId, id, {
      sections: template.sections,
      paymentPlan: template.paymentPlan,
    });
  }
}
