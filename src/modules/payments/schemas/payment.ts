import { z } from 'zod';

import { createListQuerySchema } from '@/shared/pagination/pagination-schema';

/**
 * Same regex as `shared/money/money-serialization.ts`'s `MoneyWireSchema`,
 * redeclared with a concrete `z.string()` base instead of imported directly.
 * `MoneyWireSchema` is typed `z.ZodType<string>` (a generic escape hatch to
 * keep `shared/money` as the single Decimal boundary), and that annotation
 * widens `z.input<...>` to `unknown` for any object embedding it, which
 * breaks TanStack Form's per-field type inference on `CreatePaymentSchema`.
 * Runtime behavior is identical; only the static type differs.
 */
const moneyWire = z
  .string()
  .regex(/^-?\d+(\.\d{1,4})?$/, 'Monto inválido');

export const PaymentDirectionSchema = z.enum(['inbound', 'outbound'], {
  error: 'Selecciona la dirección del pago',
});
export const PaymentMethodSchema = z.enum(
  ['cash', 'bank_transfer', 'card', 'check', 'other'],
  { error: 'Selecciona el método de pago' },
);

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe ser AAAA-MM-DD');

function emptyToUndefined(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  return value.trim() === '' ? undefined : value.trim();
}

const optionalText = (max: number) =>
  z.preprocess(emptyToUndefined, z.string().max(max, `Máximo ${max} caracteres`).optional());

/**
 * Mirrors the DB `payment_counterparty_matches_direction` CHECK (design §14):
 * inbound -> clientId set, supplierId null; outbound -> supplierId set,
 * clientId null. The app-level schema validates the same rule the DB
 * constraint enforces, rather than fighting it or leaving a gap the DB
 * backstop would silently close with a 500 instead of a 422.
 */
const PaymentFieldsSchema = z
  .object({
    direction: PaymentDirectionSchema,
    clientId: z.string().optional(),
    supplierId: z.string().optional(),
    paidAt: isoDate,
    amount: moneyWire,
    currencyCode: z.string().trim().length(3).default('COP'),
    method: PaymentMethodSchema,
    reference: optionalText(200),
    notes: optionalText(5000),
    /**
     * Required only when 2+ issuers exist — enforced in `PaymentService.create`,
     * mirroring `resolveClientIssuerId`/`resolveSupplierIssuerId`.
     */
    issuerId: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.direction === 'inbound') {
      if (!value.clientId) {
        ctx.addIssue({
          code: 'custom',
          message: 'Selecciona un cliente para un pago entrante',
          path: ['clientId'],
        });
      }
      if (value.supplierId) {
        ctx.addIssue({
          code: 'custom',
          message: 'Un pago entrante no puede tener proveedor',
          path: ['supplierId'],
        });
      }
    } else {
      if (!value.supplierId) {
        ctx.addIssue({
          code: 'custom',
          message: 'Selecciona un proveedor para un pago saliente',
          path: ['supplierId'],
        });
      }
      if (value.clientId) {
        ctx.addIssue({
          code: 'custom',
          message: 'Un pago saliente no puede tener cliente',
          path: ['clientId'],
        });
      }
    }

    const amount = Number(value.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      ctx.addIssue({
        code: 'custom',
        message: 'El monto debe ser mayor a cero',
        path: ['amount'],
      });
    }
  });

export const CreatePaymentSchema = PaymentFieldsSchema;

export const CreatePaymentAllocationSchema = z
  .object({
    documentId: z.string().min(1, 'Selecciona un documento'),
    amount: moneyWire,
  })
  .superRefine((value, ctx) => {
    const amount = Number(value.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      ctx.addIssue({
        code: 'custom',
        message: 'El monto debe ser mayor a cero',
        path: ['amount'],
      });
    }
  });

export const PAYMENT_SORT_FIELDS = ['paidAt', 'amount', 'createdAt'] as const;

export const ListPaymentsQuerySchema = createListQuerySchema(
  z.object({
    direction: z.preprocess(
      emptyToUndefined,
      PaymentDirectionSchema.optional(),
    ),
    clientId: z.preprocess(emptyToUndefined, z.string().optional()),
    supplierId: z.preprocess(emptyToUndefined, z.string().optional()),
  }),
  { sortFields: PAYMENT_SORT_FIELDS, defaultSort: 'paidAt' },
);

export type CreatePaymentInput = z.infer<typeof CreatePaymentSchema>;
export type CreatePaymentAllocationInput = z.infer<
  typeof CreatePaymentAllocationSchema
>;
export type ListPaymentsQuery = z.infer<typeof ListPaymentsQuerySchema>;
