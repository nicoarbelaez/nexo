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

export const QuoteSchema = z.object({
  issuer: IssuerSchema.partial().optional(),
  quote: DocumentMetaSchema.extend({
    validUntil: DateSchema,
  }),
  client: ClientSchema,
  features: z.array(FeatureSchema).optional(),
});

export type QuoteData = z.infer<typeof QuoteSchema>;
export type QuoteItem = z.infer<typeof QuoteItemSchema>;
