import { z } from 'zod';

/** Shown on priced leaves (not group/parent aggregators). */
export const UNIT_PRICE_MUST_BE_POSITIVE =
  'El valor unitario debe ser mayor a 0.';

/** Recovery copy for the table-input error tooltip (not in the Zod message). */
export const UNIT_PRICE_ZERO_HINT =
  'Usa descuento 100% si no tiene costo';

const unitPriceNumber = z.coerce
  .number({ error: 'El precio unitario es obligatorio' })
  .finite('El precio no es válido')
  .int('El precio debe ser un entero')
  .max(2_147_483_647, 'El precio es demasiado alto');

const DocumentItemFieldsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El concepto es obligatorio')
    .max(500, 'Máximo 500 caracteres'),
  description: z
    .string()
    .max(2000, 'Máximo 2000 caracteres')
    .optional()
    .or(z.literal(''))
    .transform((value) => (value === '' ? undefined : value)),
  quantity: z.coerce
    .number({ error: 'La cantidad es obligatoria' })
    .finite('La cantidad no es válida')
    .positive('La cantidad debe ser mayor a 0')
    .max(99_999_999, 'La cantidad es demasiado alta'),
  unit: z
    .string()
    .max(32, 'Máximo 32 caracteres')
    .optional()
    .or(z.literal(''))
    .transform((value) => (value === '' ? undefined : value)),
  unitPrice: unitPriceNumber.nonnegative('El precio no puede ser negativo'),
  discountRate: z.coerce
    .number()
    .min(0, 'El descuento no puede ser negativo')
    .max(100, 'El descuento no puede superar 100%')
    .optional()
    .nullable(),
  taxRate: z.coerce
    .number({ error: 'La tarifa de IVA es obligatoria' })
    .int('La tarifa de IVA debe ser un entero')
    .min(0, 'La tarifa de IVA no puede ser negativa')
    .max(100, 'La tarifa de IVA no puede superar 100%')
    .default(19),
  withholdingRate: z.coerce
    .number()
    .min(0, 'La retención no puede ser negativa')
    .max(100, 'La retención no puede superar 100%')
    .optional()
    .nullable(),
  icon: z
    .string()
    .max(64, 'Máximo 64 caracteres')
    .optional()
    .or(z.literal(''))
    .transform((value) => (value === '' ? undefined : value)),
});

/** Leaf line — no further nesting. */
export type DocumentItemLeafInput = {
  name: string;
  description?: string;
  quantity: number;
  unit?: string;
  unitPrice: number;
  discountRate?: number | null;
  taxRate: number;
  withholdingRate?: number | null;
  icon?: string;
};

/** Parent row — optional leaf children. */
export type DocumentItemParentInput = DocumentItemLeafInput & {
  children?: DocumentItemLeafInput[];
};

/**
 * Root / group item — optional parent children (max depth 3:
 * group → parent → leaf).
 */
export type DocumentItemInput = DocumentItemLeafInput & {
  children?: DocumentItemParentInput[];
};

function refineUnitPriceWhenNoChildren(
  value: { unitPrice: number; children?: unknown[] },
  ctx: z.RefinementCtx,
) {
  if ((value.children?.length ?? 0) > 0) return;
  if (value.unitPrice !== 0) return;
  ctx.addIssue({
    code: 'custom',
    path: ['unitPrice'],
    message: UNIT_PRICE_MUST_BE_POSITIVE,
  });
}

const DocumentItemLeafSchema: z.ZodType<DocumentItemLeafInput> =
  DocumentItemFieldsSchema.extend({
    unitPrice: unitPriceNumber.positive(UNIT_PRICE_MUST_BE_POSITIVE),
  });

const DocumentItemParentSchema: z.ZodType<DocumentItemParentInput> =
  DocumentItemFieldsSchema.extend({
    children: z.array(DocumentItemLeafSchema).optional(),
  }).superRefine(refineUnitPriceWhenNoChildren);

export const DocumentItemInputSchema: z.ZodType<DocumentItemInput> =
  DocumentItemFieldsSchema.extend({
    children: z.array(DocumentItemParentSchema).optional(),
  }).superRefine(refineUnitPriceWhenNoChildren);
