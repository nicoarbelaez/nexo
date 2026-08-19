import { z } from 'zod';

import { DocumentItemInputSchema } from '@/modules/documents/schemas/document/document-item';
import { DocumentSectionInputSchema } from '@/modules/documents/schemas/document/document-section';
import { PaymentPlanInputSchema } from '@/modules/documents/schemas/payment-plan';
import { createListQuerySchema } from '@/shared/pagination/pagination-schema';
import {
  DEFAULT_SELECT_OPERATOR,
  SELECT_FILTER_OPERATORS,
} from '@/shared/table/entity-data-grid/query/filter-operator';

export const DocumentTypeSchema = z.enum(['quote', 'collection', 'invoice'], {
  error: 'Selecciona el tipo de documento',
});

export const DocumentStatusSchema = z.enum(
  ['draft', 'issued', 'sent', 'accepted', 'rejected', 'expired', 'voided'],
  { error: 'Selecciona el estado' },
);

function emptyToUndefined(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  return value.trim() === '' ? undefined : value.trim();
}

const optionalText = (max: number) =>
  z.preprocess(
    emptyToUndefined,
    z.string().max(max, `Máximo ${max} caracteres`).optional(),
  );

export const CreateDocumentObjectSchema = z.object({
  type: DocumentTypeSchema,
  issuerId: z.string().min(1, 'Selecciona un emisor'),
  clientId: z.string().min(1, 'Selecciona un cliente'),
  title: z
    .string()
    .trim()
    .min(1, 'El título es obligatorio')
    .max(200, 'Máximo 200 caracteres'),
  concept: optionalText(2000),
  city: optionalText(120),
  issueDate: z.coerce.date({ error: 'La fecha es obligatoria' }),
  validUntil: z.coerce.date().optional().nullable(),
  currencyCode: z
    .string()
    .length(3, 'La moneda debe tener 3 caracteres')
    .default('COP'),
  items: z.array(DocumentItemInputSchema).min(1, 'Agrega al menos un ítem'),
  sections: z.array(DocumentSectionInputSchema).default([]),
  paymentPlan: PaymentPlanInputSchema.default({ columns: [], rows: [] }),
});

export const MIN_ISSUE_DATE_ISO = '2000-01-01';
export const MAX_VALIDITY_YEARS = 10;
const MIN_ISSUE_MS = Date.UTC(2000, 0, 1);

function todayIsoDate(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function issueIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function isIssueDateAfterToday(issueDate: Date, now = new Date()): boolean {
  return issueIsoDate(issueDate) > todayIsoDate(now);
}

export function refineDocumentDates<
  T extends { issueDate?: Date; validUntil?: Date | null },
>(value: T, ctx: z.RefinementCtx) {
  if (value.issueDate && Number.isNaN(value.issueDate.getTime())) {
    ctx.addIssue({
      code: 'custom',
      path: ['issueDate'],
      message: 'La fecha es obligatoria',
    });
    return;
  }

  if (value.issueDate && value.issueDate.getTime() < MIN_ISSUE_MS) {
    ctx.addIssue({
      code: 'custom',
      path: ['issueDate'],
      message: 'La fecha de emisión no puede ser anterior al año 2000',
    });
  }

  if (value.issueDate && isIssueDateAfterToday(value.issueDate)) {
    ctx.addIssue({
      code: 'custom',
      path: ['issueDate'],
      message: 'La fecha de emisión no puede ser posterior a hoy',
    });
  }

  if (
    value.validUntil &&
    value.issueDate &&
    value.validUntil.getTime() <= value.issueDate.getTime()
  ) {
    ctx.addIssue({
      code: 'custom',
      path: ['validUntil'],
      message: 'La vigencia debe ser posterior a la fecha de emisión',
    });
  }

  if (value.validUntil && value.issueDate) {
    const maxValid = new Date(value.issueDate);
    maxValid.setFullYear(maxValid.getFullYear() + MAX_VALIDITY_YEARS);
    if (value.validUntil.getTime() > maxValid.getTime()) {
      ctx.addIssue({
        code: 'custom',
        path: ['validUntil'],
        message: 'La vigencia no puede superar 10 años desde la emisión',
      });
    }
  }
}

export const CreateDocumentSchema = CreateDocumentObjectSchema.superRefine(
  refineDocumentDates,
);

export const UpdateDocumentSchema = CreateDocumentObjectSchema.omit({
  type: true,
})
  .partial()
  .extend({
    items: z
      .array(DocumentItemInputSchema)
      .min(1, 'Agrega al menos un ítem')
      .optional(),
  })
  .superRefine(refineDocumentDates);

export const DOCUMENT_SORT_FIELDS = [
  'number',
  'title',
  'status',
  'total',
  'issueDate',
  'createdAt',
] as const;

export const ListDocumentsQuerySchema = createListQuerySchema(
  z.object({
    status: z.preprocess((value) => {
      if (typeof value !== 'string') return value;
      return value.trim() === '' ? undefined : value.trim();
    }, DocumentStatusSchema.optional()),
    statusOp: z
      .preprocess((value) => {
        if (typeof value !== 'string') return value;
        return value.trim() === '' ? undefined : value.trim();
      }, z.enum(SELECT_FILTER_OPERATORS, { error: 'Operador no soportado' }).optional())
      .default(DEFAULT_SELECT_OPERATOR),
    clientId: z.string().min(1).optional(),
    type: DocumentTypeSchema.optional(),
  }),
  { sortFields: DOCUMENT_SORT_FIELDS, defaultSort: 'createdAt' },
);

export const TransitionDocumentStatusSchema = z.object({
  status: DocumentStatusSchema,
});

export type CreateDocumentInput = z.infer<typeof CreateDocumentSchema>;
export type UpdateDocumentInput = z.infer<typeof UpdateDocumentSchema>;
export type ListDocumentsQuery = z.infer<typeof ListDocumentsQuerySchema>;
export type TransitionDocumentStatusInput = z.infer<
  typeof TransitionDocumentStatusSchema
>;
