import { z } from 'zod';

import {
  DEFAULT_TEXT_OPERATOR,
  TEXT_FILTER_OPERATORS,
} from '@/shared/table/entity-data-grid/query/filter-operator';

function emptyToUndefined(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  return value.trim() === '' ? undefined : value.trim();
}

const optionalFilterText = z.preprocess(
  emptyToUndefined,
  z.string().max(32, 'Máximo 32 caracteres').optional(),
);

const optionalIsoDate = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe ser AAAA-MM-DD')
    .optional(),
);

/**
 * Only the operators implemented end to end (see filter-operator.ts) are
 * accepted here — anything else 400s instead of silently reaching Prisma as
 * a no-op.
 */
const textFilterOperator = z
  .preprocess(
    emptyToUndefined,
    z.enum(TEXT_FILTER_OPERATORS, { error: 'Operador no soportado' }).optional(),
  )
  .default(DEFAULT_TEXT_OPERATOR);

export const ListChipQuerySchema = z.object({
  phone: optionalFilterText,
  phoneOp: textFilterOperator,
  taxId: optionalFilterText,
  taxIdOp: textFilterOperator,
  createdFrom: optionalIsoDate,
  createdTo: optionalIsoDate,
});

export const PaginationQuerySchema = z.object({
  page: z.coerce
    .number('La página debe ser un número')
    .int('La página debe ser un entero')
    .min(1, 'La página debe ser mayor o igual a 1')
    .default(1),
  perPage: z.coerce
    .number('El tamaño de página debe ser un número')
    .int('El tamaño de página debe ser un entero')
    .min(1, 'El tamaño de página debe ser mayor o igual a 1')
    .max(100, 'El tamaño de página no puede superar 100')
    .default(20),
  order: z.enum(['asc', 'desc'], { error: 'Selecciona un orden válido' }).default('desc'),
  search: z.preprocess(
    (value) => (typeof value === 'string' ? value.trim() : value),
    z.string().max(200, 'Máximo 200 caracteres').optional(),
  ),
  searchOp: textFilterOperator,
});

export type PaginationQuery = z.infer<typeof PaginationQuerySchema>;

export function createListQuerySchema<
  BaseShape extends z.ZodRawShape,
  SortFields extends readonly [string, ...string[]],
>(
  baseSchema: z.ZodObject<BaseShape>,
  options: { sortFields: SortFields; defaultSort: SortFields[number] },
) {
  return baseSchema
    .extend(ListChipQuerySchema.shape)
    .extend(PaginationQuerySchema.shape)
    .extend({
      sort: z
        .enum(options.sortFields, { error: 'Selecciona un campo de orden válido' })
        .default(options.defaultSort),
    });
}
