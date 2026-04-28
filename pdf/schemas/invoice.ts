import { z } from "zod";

export const InvoiceItemSchema = z.object({
  name: z.string().min(1),
  price: z.number().positive(),
});

export const InvoiceSchema = z.object({
  client: z.string().min(1),
  items: z.array(InvoiceItemSchema).min(1),
  total: z.number().positive(),
});

export type InvoiceData = z.infer<typeof InvoiceSchema>;
export type InvoiceItem = z.infer<typeof InvoiceItemSchema>;
