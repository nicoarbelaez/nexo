import { z } from 'zod';

import { TAX_ID_MAX_DIGITS } from '@/modules/clients/lib/tax-id/tax-id-input-formatter';
import { createListQuerySchema } from '@/shared/pagination/pagination-schema';
import { validateTaxId } from '@/modules/clients/lib/tax-id/validate-tax-id';
import {
  CLIENT_PHONE_ISSUE_MESSAGE,
  getClientPhoneIssue,
  normalizePhoneToE164,
} from '@/shared/forms/e164-phone';
import {
  DEFAULT_SELECT_OPERATOR,
  SELECT_FILTER_OPERATORS,
} from '@/shared/table/entity-data-grid/query/filter-operator';

export const ClientKindSchema = z.enum(['individual', 'company'], {
  error: 'Selecciona el tipo de cliente',
});
export const TaxIdTypeSchema = z.enum(['nit', 'cc', 'ce', 'other'], {
  error: 'Selecciona el tipo de identificación',
});
export const ClientStatusSchema = z.enum(['prospect', 'active', 'archived'], {
  error: 'Selecciona el estado',
});

/** Form inputs send "" for cleared optionals; treat as omitted. */
function emptyToUndefined(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  return value.trim() === '' ? undefined : value.trim();
}

const optionalText = (max: number, min = 1) =>
  z.preprocess(
    emptyToUndefined,
    z.string().min(min, `Mínimo ${min} caracteres`).max(max, `Máximo ${max} caracteres`).optional(),
  );

const optionalEmail = z.preprocess(emptyToUndefined, z.email('Email inválido').optional());

const optionalUrl = z.preprocess(emptyToUndefined, z.url('URL inválida').optional());

/** Persist E.164 (`+573001234567`). Empty string → null so PATCH clears DB. */
const optionalPhone = z.preprocess(
  (value) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    if (!trimmed) return null;
    return normalizePhoneToE164(trimmed) ?? trimmed;
  },
  z
    .union([
      z.null(),
      z.string().superRefine((value, ctx) => {
        const issue = getClientPhoneIssue(value);
        if (!issue) return;
        ctx.addIssue({
          code: 'custom',
          message: CLIENT_PHONE_ISSUE_MESSAGE[issue],
        });
      }),
    ])
    .optional(),
);

const taxIdRawSchema = z
  .string()
  .min(1, 'El documento es obligatorio')
  .superRefine((raw, ctx) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length > TAX_ID_MAX_DIGITS) {
      ctx.addIssue({
        code: 'custom',
        message: `Máximo ${TAX_ID_MAX_DIGITS} dígitos`,
      });
    }
  });

const ClientFieldsSchema = z.object({
  kind: ClientKindSchema,
  displayName: z
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio')
    .max(200, 'Máximo 200 caracteres'),
  legalName: optionalText(300),
  tradeName: optionalText(300),
  primaryContactName: optionalText(200),
  taxIdType: TaxIdTypeSchema,
  taxIdRaw: taxIdRawSchema,
  email: optionalEmail,
  phone: optionalPhone,
  website: optionalUrl,
  addressLine: optionalText(300, 0),
  city: optionalText(120, 0),
  region: optionalText(120, 0),
  postalCode: optionalText(32, 0),
  country: z.string().trim().length(2).default('CO'),
  status: ClientStatusSchema.default('active'),
  notes: optionalText(5000, 0),
  defaultCurrencyCode: z.string().trim().length(3).default('COP'),
  /**
   * Required only when 2+ issuers exist — enforced in `ClientService.create`,
   * not here, because that depends on runtime issuer count, not the shape of
   * a single submission. With exactly one issuer, the service auto-selects it.
   */
  issuerId: z.string().optional(),
});

function refineTaxId(
  value: { taxIdType: z.infer<typeof TaxIdTypeSchema>; taxIdRaw: string },
  ctx: z.RefinementCtx,
) {
  const result = validateTaxId({
    type: value.taxIdType,
    raw: value.taxIdRaw,
  });
  if (!result.ok) {
    ctx.addIssue({
      code: 'custom',
      message: result.error,
      path: ['taxIdRaw'],
    });
  }
}

export const CreateClientSchema = ClientFieldsSchema.superRefine(refineTaxId);

export const UpdateClientSchema = ClientFieldsSchema.partial().superRefine((value, ctx) => {
  if (value.taxIdType != null || value.taxIdRaw != null) {
    if (!value.taxIdType || !value.taxIdRaw) {
      ctx.addIssue({
        code: 'custom',
        message: 'Tipo y número de documento deben enviarse juntos',
        path: ['taxIdRaw'],
      });
      return;
    }
    refineTaxId({ taxIdType: value.taxIdType, taxIdRaw: value.taxIdRaw }, ctx);
  }
});

export const CLIENT_SORT_FIELDS = [
  'displayName',
  'status',
  'createdAt',
  'updatedAt',
] as const;

export const ListClientsQuerySchema = createListQuerySchema(
  z.object({
    status: z.preprocess((value) => {
      if (typeof value !== 'string') return value;
      return value.trim() === '' ? undefined : value.trim();
    }, ClientStatusSchema.optional()),
    statusOp: z
      .preprocess((value) => {
        if (typeof value !== 'string') return value;
        return value.trim() === '' ? undefined : value.trim();
      }, z.enum(SELECT_FILTER_OPERATORS, { error: 'Operador no soportado' }).optional())
      .default(DEFAULT_SELECT_OPERATOR),
  }),
  { sortFields: CLIENT_SORT_FIELDS, defaultSort: 'createdAt' },
);

export type CreateClientFormValues = z.input<typeof ClientFieldsSchema>;
export type CreateClientInput = z.infer<typeof CreateClientSchema>;
export type UpdateClientInput = z.infer<typeof UpdateClientSchema>;
export type ListClientsQuery = z.infer<typeof ListClientsQuerySchema>;
