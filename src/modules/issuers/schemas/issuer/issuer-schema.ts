import { z } from 'zod';

export const TaxIdTypeSchema = z.enum(['nit', 'cc', 'ce', 'other'], {
  error: 'Selecciona el tipo de identificación',
});

/** Form inputs send "" for cleared optionals; treat as omitted. */
function emptyToUndefined(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  return value.trim() === '' ? undefined : value.trim();
}

const optionalText = (max: number) =>
  z.preprocess(
    emptyToUndefined,
    z.string().max(max, `Máximo ${max} caracteres`).optional(),
  );

const optionalEmail = z.preprocess(emptyToUndefined, z.email('Email inválido').optional());

const optionalUrl = z.preprocess(emptyToUndefined, z.url('URL inválida').optional());

const IssuerFieldsSchema = z.object({
  legalName: z
    .string()
    .trim()
    .min(1, 'La razón social es obligatoria')
    .max(300, 'Máximo 300 caracteres'),
  tradeName: optionalText(300),
  taxIdType: TaxIdTypeSchema.default('nit'),
  taxIdNumber: z
    .string()
    .trim()
    .min(1, 'El número de identificación es obligatorio')
    .max(32, 'Máximo 32 caracteres'),
  taxIdDv: optionalText(4),
  email: optionalEmail,
  phone: optionalText(32),
  website: optionalUrl,
  logoUrl: optionalText(2048),
  signatureImageUrl: optionalText(2048),
  signatureNote: optionalText(2000),
  addressLine: optionalText(300),
  city: optionalText(120),
  region: optionalText(120),
  postalCode: optionalText(32),
  country: z.string().trim().length(2).default('CO'),
  defaultCurrencyCode: z.string().trim().length(3, 'Selecciona una moneda'),
  isDefault: z.boolean().default(false),
});

export const CreateIssuerSchema = IssuerFieldsSchema;
export const UpdateIssuerSchema = IssuerFieldsSchema.partial();

export type CreateIssuerFormValues = z.input<typeof IssuerFieldsSchema>;
export type CreateIssuerInput = z.infer<typeof CreateIssuerSchema>;
export type UpdateIssuerInput = z.infer<typeof UpdateIssuerSchema>;
