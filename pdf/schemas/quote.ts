import { z } from 'zod';

export const QuoteItemSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().positive(),
  total: z.number().positive(),
});

export const QuoteSchema = z.object({
  reference: z.string().optional(),
  client: z.string().min(1),
  validUntil: z.string().optional(),
  items: z.array(QuoteItemSchema).min(1),
  subtotal: z.number().positive(),
  taxRate: z.number().min(0).max(100).optional(),
  tax: z.number().min(0).optional(),
  total: z.number().positive(),
  notes: z.string().optional(),
});

export type QuoteData = z.infer<typeof QuoteSchema>;
export type QuoteItem = z.infer<typeof QuoteItemSchema>;
