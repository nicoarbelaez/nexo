import { z } from 'zod';

import { MAX_CURRENCY_MAJOR_AMOUNT } from '@/shared/money/format-money';

export const PaymentBasisSchema = z.enum(['percent', 'amount'], {
  error: 'Selecciona el tipo de hito',
});

export const PaymentPlanColumnSchema = z.object({
  key: z
    .string()
    .regex(/^[a-z0-9_-]{1,32}$/, 'Clave de columna inválida'),
  header: z
    .string()
    .trim()
    .min(1, 'El encabezado es obligatorio')
    .max(120, 'Máximo 120 caracteres'),
  basis: PaymentBasisSchema,
});

export const PaymentPlanCellSchema = z.object({
  percent: z.coerce
    .number()
    .min(0, 'El porcentaje no puede ser negativo')
    .max(100, 'El porcentaje no puede superar 100%')
    .optional()
    .nullable(),
  amount: z.coerce
    .number()
    .int('El monto debe ser un entero')
    .nonnegative('El monto no puede ser negativo')
    .max(MAX_CURRENCY_MAJOR_AMOUNT, 'El monto es demasiado alto')
    .optional()
    .nullable(),
});

export const PaymentPlanRowSchema = z.object({
  concept: z
    .string()
    .trim()
    .min(1, 'El concepto es obligatorio')
    .max(200, 'Máximo 200 caracteres'),
  total: z.coerce
    .number()
    .int('El total debe ser un entero')
    .nonnegative('El total no puede ser negativo')
    .max(MAX_CURRENCY_MAJOR_AMOUNT, 'El total es demasiado alto')
    .optional()
    .default(0),
  cells: z.record(z.string(), PaymentPlanCellSchema),
});

export const PaymentPlanInputSchema = z
  .object({
    columns: z
      .array(PaymentPlanColumnSchema)
      .max(12, 'Máximo 12 columnas'),
    rows: z.array(PaymentPlanRowSchema).max(50, 'Máximo 50 filas'),
  })
  .superRefine((value, ctx) => {
    const keys = value.columns.map((column) => column.key);
    const seen = new Set<string>();
    for (const [index, key] of keys.entries()) {
      if (seen.has(key)) {
        ctx.addIssue({
          code: 'custom',
          path: ['columns', index, 'key'],
          message: 'La clave de columna debe ser única',
        });
      }
      seen.add(key);
    }

    const columnKeySet = new Set(keys);
    value.rows.forEach((row, rowIndex) => {
      for (const cellKey of Object.keys(row.cells)) {
        if (!columnKeySet.has(cellKey)) {
          ctx.addIssue({
            code: 'custom',
            path: ['rows', rowIndex, 'cells', cellKey],
            message: 'La celda hace referencia a una columna inexistente',
          });
        }
      }
    });

    if (value.columns.length === 0) return;
    value.rows.forEach((row, rowIndex) => {
      for (const column of value.columns) {
        const cell = row.cells[column.key];
        const missing =
          column.basis === 'percent'
            ? cell?.percent == null
            : cell?.amount == null;
        if (missing) {
          ctx.addIssue({
            code: 'custom',
            path: ['rows', rowIndex, 'cells', column.key, column.basis],
            message: 'Ingresa el valor del hito',
          });
        }
      }
    });
  });

export type PaymentPlanColumnInput = z.infer<typeof PaymentPlanColumnSchema>;
export type PaymentPlanCellInput = z.infer<typeof PaymentPlanCellSchema>;
export type PaymentPlanRowInput = z.infer<typeof PaymentPlanRowSchema>;
export type PaymentPlanInput = z.infer<typeof PaymentPlanInputSchema>;
