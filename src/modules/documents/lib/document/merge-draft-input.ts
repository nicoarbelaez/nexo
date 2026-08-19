import {
  itemsFromDto,
  paymentPlanFromDto,
  sectionsFromDto,
} from '@/modules/documents/lib/document/document-item-input-from-dto';
import {
  toDocumentDto,
  type DocumentWithRelations,
} from '@/modules/documents/mappers/document-mapper';
import type {
  CreateDocumentInput,
  UpdateDocumentInput,
} from '@/modules/documents/schemas/document/document';

export function mergeDraftInput(
  existing: DocumentWithRelations,
  input: UpdateDocumentInput,
): CreateDocumentInput {
  const dto = toDocumentDto(existing);
  return {
    type: existing.type,
    issuerId: input.issuerId ?? existing.issuerId,
    clientId: input.clientId ?? existing.clientId,
    title: input.title ?? existing.title,
    concept:
      input.concept !== undefined
        ? input.concept
        : (existing.concept ?? undefined),
    city: input.city !== undefined ? input.city : (existing.city ?? undefined),
    issueDate: input.issueDate ?? existing.issueDate ?? new Date(),
    validUntil:
      input.validUntil !== undefined ? input.validUntil : existing.validUntil,
    currencyCode: input.currencyCode ?? existing.currencyCode,
    items: input.items ?? itemsFromDto(dto.items),
    sections: input.sections ?? sectionsFromDto(dto.sections),
    paymentPlan: input.paymentPlan ?? paymentPlanFromDto(dto.paymentPlan),
  };
}
