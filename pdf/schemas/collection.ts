import { z } from 'zod';
import {
  ClientSchema,
  DocumentMetaSchema,
  IssuerSchema,
} from '@/pdf/schemas/shared';

const BaseItemSchema = z.object({
  desc: z.string().min(1),
  cant: z.union([z.string(), z.number()]).optional(),
  val: z.number().min(0).optional(),
  payment: z.number().min(0).optional(),
});

const CollectionSubItemSchema = BaseItemSchema;

export const CollectionItemSchema = BaseItemSchema.extend({
  subItems: z.array(CollectionSubItemSchema).optional(),
});

export type CollectionSubItem = z.infer<typeof CollectionSubItemSchema>;

export const AdvanceSchema = z.object({
  label: z.string().min(1),
  value: z.number().min(0),
});

export const CollectionSchema = z.object({
  /**
   * Datos del emisor. Opcional: si no se provee, se usan los datos del
   * emisor por defecto definidos en `pdf/config/issuer.ts`.
   */
  issuer: IssuerSchema.partial().optional(),
  invoice: DocumentMetaSchema,
  client: ClientSchema,
  items: z.array(CollectionItemSchema).min(1),
  advances: z.array(AdvanceSchema).optional(),
  notes: z.array(z.object({ text: z.string().min(1) })).optional(),
});

export type CollectionData = z.infer<typeof CollectionSchema>;
export type CollectionItem = z.infer<typeof CollectionItemSchema>;
export type Advance = z.infer<typeof AdvanceSchema>;
export type Note = { text: string };
