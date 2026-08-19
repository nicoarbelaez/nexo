import { buildNestedDocumentData } from '@/modules/documents/lib/build-nested-document-data';
import {
  itemsFromDto,
  paymentPlanFromDto,
  sectionsFromDto,
} from '@/modules/documents/lib/document/document-item-input-from-dto';
import {
  toDocumentDto,
  type DocumentDto,
  type DocumentWithRelations,
} from '@/modules/documents/mappers/document-mapper';
import type { DocumentRepository } from '@/modules/documents/repositories/document/document-repository';
import type { CreateDocumentInput } from '@/modules/documents/schemas/document/document';

type CreateFn = (
  ownerUserId: string,
  input: CreateDocumentInput,
) => Promise<DocumentDto>;

export async function duplicateDocument(input: {
  ownerUserId: string;
  source: DocumentWithRelations;
  create: CreateFn;
}): Promise<DocumentDto> {
  const dto = toDocumentDto(input.source);
  return input.create(input.ownerUserId, {
    type: input.source.type,
    issuerId: input.source.issuerId,
    clientId: input.source.clientId,
    title: input.source.title,
    concept: input.source.concept ?? undefined,
    city: input.source.city ?? undefined,
    issueDate: input.source.issueDate ?? new Date(),
    validUntil: input.source.validUntil,
    currencyCode: input.source.currencyCode,
    items: itemsFromDto(dto.items),
    sections: sectionsFromDto(dto.sections),
    paymentPlan: paymentPlanFromDto(dto.paymentPlan),
  });
}

/**
 * A new version is always a fresh DRAFT — it gets its own `number` only if
 * and when IT is later issued via `issueDocument()`. Numbering is never
 * assigned at version-creation time (spec: "Number assigned only at
 * issuance") — this is a correction versus the pre-redesign code, which
 * incorrectly allocated a number here too.
 */
export async function createDocumentVersion(input: {
  ownerUserId: string;
  source: DocumentWithRelations;
  repository: DocumentRepository;
}): Promise<DocumentDto> {
  const dto = toDocumentDto(input.source);
  const { totals, children } = buildNestedDocumentData({
    items: itemsFromDto(dto.items),
    sections: sectionsFromDto(dto.sections),
    paymentPlan: paymentPlanFromDto(dto.paymentPlan),
  });
  const created = await input.repository.createWithChildren({
    issuerId: input.source.issuerId,
    ownerUserId: input.ownerUserId,
    clientId: input.source.clientId,
    parentDocumentId: input.source.id,
    type: input.source.type,
    version: input.source.version + 1,
    status: 'draft',
    title: input.source.title,
    concept: input.source.concept,
    city: input.source.city,
    issueDate: input.source.issueDate,
    validUntil: input.source.validUntil,
    currencyCode: input.source.currencyCode,
    subtotal: totals.subtotal,
    discountTotal: totals.discountTotal,
    taxTotal: totals.taxTotal,
    withholdingTotal: totals.withholdingTotal,
    total: totals.total,
    itemRows: children.itemRows,
    sections: children.sections,
    paymentPlan: paymentPlanFromDto(dto.paymentPlan),
  });
  return toDocumentDto(created);
}
