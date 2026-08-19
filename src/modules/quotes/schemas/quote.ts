import { z } from 'zod';

import {
  CreateDocumentObjectSchema,
  DocumentStatusSchema,
  ListDocumentsQuerySchema,
  refineDocumentDates,
} from '@/modules/documents/schemas/document/document';
import { refineFeatureGroupSections } from '@/modules/quotes/schemas/refine-feature-group-sections';

export const CreateQuoteSchema = CreateDocumentObjectSchema.omit({
  type: true,
})
  .extend({
    // Optional here (unlike the generic document schema): a single-issuer
    // install auto-defaults server-side (`resolveQuoteIssuerId`), mirroring
    // the client-creation rule from WU-5. Only required when 2+ issuers
    // exist, enforced by the service, not the schema.
    issuerId: z.string().min(1, 'Selecciona un emisor').optional(),
  })
  .superRefine((value, ctx) => {
  if (!value.validUntil) {
    ctx.addIssue({
      code: 'custom',
      path: ['validUntil'],
      message: 'La vigencia es obligatoria',
    });
  }
  refineDocumentDates(value, ctx);
  refineFeatureGroupSections(value.sections, ctx);
});

export const UpdateQuoteSchema = CreateQuoteSchema;

export const ListQuotesQuerySchema = ListDocumentsQuerySchema.omit({
  type: true,
});

export const TransitionQuoteStatusSchema = z.object({
  status: DocumentStatusSchema,
});

export type CreateQuoteInput = z.infer<typeof CreateQuoteSchema>;
export type UpdateQuoteInput = z.infer<typeof UpdateQuoteSchema>;
export type ListQuotesQuery = z.infer<typeof ListQuotesQuerySchema>;
export type TransitionQuoteStatusInput = z.infer<
  typeof TransitionQuoteStatusSchema
>;
