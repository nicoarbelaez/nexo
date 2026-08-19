import { z } from 'zod';
import {
  ClientSchema,
  DateSchema,
  DocumentMetaSchema,
  IssuerSchema,
} from '@/modules/pdf/types/shared';
import { IconSchema } from '@/modules/pdf/types/icons';

export const QuoteItemSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().positive(),
  total: z.number().positive(),
});

export const IconListItemSchema = z.object({
  icon: IconSchema,
  text: z.string().min(1),
});

export const IconListSchema = z.object({
  title: z.string().min(1),
  items: z.array(IconListItemSchema),
});

export const RecurringItemSchema = z.object({
  concept: z.string().min(1),
  value: z.number().nonnegative(),
});

export const FeatureSchema = z.object({
  title: z.string(),
  icon: IconSchema,
  items: z.array(z.string()),
});

export const BillingSubItemSchema = z.object({
  concept: z.string().min(1),
  cant: z.number().int().positive().optional(),
  unitPrice: z.number().nonnegative().optional(),
  total: z.number().nonnegative(),
});

export const BillingItemSchema = z.object({
  concept: z.string().min(1),
  cant: z.number().int().positive().optional(),
  unitPrice: z.number().nonnegative().optional(),
  subItems: z.array(BillingSubItemSchema).optional(),
});

export const BillingInfoSchema = z.object({
  title: z.string().min(1),
  note: z.string().optional(),
  items: z.array(BillingItemSchema),
});

export const PaymentColumnSchema = z.object({
  key: z.string().min(1),
  header: z.string().min(1),
});

type PaymentRowInput = {
  concept: string;
  values: Record<string, number>;
  subRows?: PaymentRowInput[];
};

export const PaymentRowSchema: z.ZodType<PaymentRowInput> = z.object({
  concept: z.string().min(1),
  values: z.record(z.string(), z.number()),
  subRows: z.lazy(() => z.array(PaymentRowSchema)).optional(),
});

export const PaymentProjectionSchema = z.object({
  title: z.string().min(1),
  note: z.string().optional(),
  columns: z.array(PaymentColumnSchema),
  rows: z.array(PaymentRowSchema),
});

export const QuoteSchema = z.object({
  /** Real document id — when present, the issuer is resolved from the DB. */
  documentId: z.string().min(1).optional(),
  /**
   * Placeholder override, used only when `documentId` is absent (preview /
   * generic API callers with no real document to resolve an issuer from).
   */
  issuer: IssuerSchema.partial().optional(),
  quote: DocumentMetaSchema.extend({
    validUntil: DateSchema,
  }),
  client: ClientSchema,
  features: z.array(FeatureSchema).optional(),
  billingInfo: BillingInfoSchema.optional(),
  billingGroups: z.array(BillingInfoSchema).optional(),
  paymentProjection: PaymentProjectionSchema.optional(),
  serviceWarranty: IconListSchema.optional(),
  discount: z.number().nonnegative().optional(),
  recurringCosts: z.array(RecurringItemSchema).optional(),
  showRecurringTotal: z.boolean().optional(),
});

export type QuoteData = z.infer<typeof QuoteSchema>;
export type QuoteItem = z.infer<typeof QuoteItemSchema>;
export type BillingInfo = z.infer<typeof BillingInfoSchema>;
export type BillingItem = z.infer<typeof BillingItemSchema>;
export type BillingSubItem = z.infer<typeof BillingSubItemSchema>;
export type PaymentProjection = z.infer<typeof PaymentProjectionSchema>;
export type PaymentColumn = z.infer<typeof PaymentColumnSchema>;
export type PaymentRow = z.infer<typeof PaymentRowSchema>;
export type IconList = z.infer<typeof IconListSchema>;
export type IconListItem = z.infer<typeof IconListItemSchema>;
export type RecurringItem = z.infer<typeof RecurringItemSchema>;
export type { Icon } from '@/modules/pdf/types/icons';
