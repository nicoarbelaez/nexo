import type {
  PaymentDirectionSchema,
  PaymentMethodSchema,
} from '@/modules/payments/schemas/payment';
import type { z } from 'zod';

/**
 * Hand-written rather than `z.input<typeof CreatePaymentSchema>` — `amount`
 * uses `MoneyWireSchema` which is typed `z.ZodType<string>` (a generic
 * escape hatch), and that widens `z.input<...>` to `unknown` for the whole
 * object, breaking TanStack Form's per-field generic inference. The runtime
 * shape still matches what `CreatePaymentSchema.parse()` expects.
 */
export type CreatePaymentFormValues = {
  direction: z.infer<typeof PaymentDirectionSchema>;
  clientId?: string;
  supplierId?: string;
  paidAt: string;
  amount: string;
  currencyCode?: string;
  method: z.infer<typeof PaymentMethodSchema>;
  /**
   * `unknown`, not `string | undefined` — `reference`/`notes` go through
   * `z.preprocess(emptyToUndefined, ...)` in the schema, and Zod always
   * infers a `preprocess` input as `unknown` regardless of the inner
   * schema. Matches the schema's actual input type; cast at the JSX call
   * site (`field.state.value as string | undefined`) instead of here.
   */
  reference?: unknown;
  notes?: unknown;
  issuerId?: string;
};

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function defaultPaymentFormValues(): CreatePaymentFormValues {
  return {
    direction: 'inbound',
    paidAt: today(),
    amount: '',
    currencyCode: 'COP',
    method: 'cash',
  };
}
