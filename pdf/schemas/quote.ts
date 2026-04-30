import { z } from 'zod';
import {
  ClientSchema,
  DateSchema,
  DocumentMetaSchema,
  IssuerSchema,
} from '@/pdf/schemas/shared';

export const QuoteItemSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().positive(),
  total: z.number().positive(),
});

export const FeatureIconSchema = z.enum(['bot', 'package', 'store']);
export type FeatureIcon = z.infer<typeof FeatureIconSchema>;

export const FeatureSchema = z.object({
  title: z.string(),
  icon: FeatureIconSchema,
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
  issuer: IssuerSchema.partial().optional(),
  quote: DocumentMetaSchema.extend({
    validUntil: DateSchema,
  }),
  client: ClientSchema,
  features: z.array(FeatureSchema).optional(),
  billingInfo: BillingInfoSchema.optional(),
  paymentProjection: PaymentProjectionSchema.optional(),
});

export type QuoteData = z.infer<typeof QuoteSchema>;
export type QuoteItem = z.infer<typeof QuoteItemSchema>;
export type BillingInfo = z.infer<typeof BillingInfoSchema>;
export type BillingItem = z.infer<typeof BillingItemSchema>;
export type BillingSubItem = z.infer<typeof BillingSubItemSchema>;
export type PaymentProjection = z.infer<typeof PaymentProjectionSchema>;
export type PaymentColumn = z.infer<typeof PaymentColumnSchema>;
export type PaymentRow = z.infer<typeof PaymentRowSchema>;
