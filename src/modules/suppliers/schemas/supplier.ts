import { z } from 'zod';

import { TAX_ID_MAX_DIGITS } from '@/modules/clients/lib/tax-id/tax-id-input-formatter';
import { validateTaxId } from '@/modules/clients/lib/tax-id/validate-tax-id';
import { createListQuerySchema } from '@/shared/pagination/pagination-schema';
import {
  CLIENT_PHONE_ISSUE_MESSAGE,
  getClientPhoneIssue,
  normalizePhoneToE164,
} from '@/shared/forms/e164-phone';

export const SupplierKindSchema = z.enum(['individual', 'company'], {
  error: 'Selecciona el tipo de proveedor',
});
export const SupplierTaxIdTypeSchema = z.enum(['nit', 'cc', 'ce', 'other'], {
  error: 'Selecciona el tipo de identificación',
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

const SupplierFieldsSchema = z.object({
  kind: SupplierKindSchema,
  displayName: z
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio')
    .max(200, 'Máximo 200 caracteres'),
  legalName: optionalText(300),
  taxIdType: SupplierTaxIdTypeSchema,
  taxIdRaw: taxIdRawSchema,
  email: optionalEmail,
  phone: optionalPhone,
  addressLine: optionalText(300, 0),
  city: optionalText(120, 0),
  region: optionalText(120, 0),
  postalCode: optionalText(32, 0),
  country: z.string().trim().length(2).default('CO'),
  bankName: optionalText(120, 0),
  bankAccountType: optionalText(60, 0),
  bankAccountNumber: optionalText(60, 0),
  notes: optionalText(5000, 0),
  /**
   * Required only when 2+ issuers exist — enforced in `SupplierService.create`,
   * mirroring `ClientService.create`'s `resolveClientIssuerId`. With exactly
   * one issuer, the service auto-selects it.
   */
  issuerId: z.string().optional(),
});

function refineTaxId(
  value: { taxIdType: z.infer<typeof SupplierTaxIdTypeSchema>; taxIdRaw: string },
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

export const CreateSupplierSchema = SupplierFieldsSchema.superRefine(refineTaxId);

export const UpdateSupplierSchema = SupplierFieldsSchema.partial().superRefine(
  (value, ctx) => {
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
  },
);

export const SUPPLIER_SORT_FIELDS = [
  'displayName',
  'createdAt',
  'updatedAt',
] as const;

export const ListSuppliersQuerySchema = createListQuerySchema(z.object({}), {
  sortFields: SUPPLIER_SORT_FIELDS,
  defaultSort: 'createdAt',
});

export type CreateSupplierFormValues = z.input<typeof SupplierFieldsSchema>;
export type CreateSupplierInput = z.infer<typeof CreateSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof UpdateSupplierSchema>;
export type ListSuppliersQuery = z.infer<typeof ListSuppliersQuerySchema>;
