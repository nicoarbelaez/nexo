import { z } from 'zod';
import { DateSchema, SignatureSchema, DocumentMetaSchema } from '@/pdf/schemas/shared';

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

export const TotalsSchema = z.object({
  projectTotal: z.number().positive(),
  subtotal: z.number().positive(),
  taxes: z.number().min(0),
  total: z.number().positive(),
  outstandingBalance: z.number().min(0),
});

export const IssuerSchema = z.object({
  name: z.string().min(1),
  document: z.string().min(1),
  address: z.string().min(1),
  phone: z.string().min(1),
  email: z.email(),
  website: z.url(),
  position: z.string().min(1),
  signature: SignatureSchema,
});

export const ClientSchema = z.object({
  company: z.string().min(1),
  name: z.string().min(1),
  taxId: z.string().min(1),
  address: z.string().min(1),
  email: z.email(),
  contact: z.string().min(1),
  signature: SignatureSchema.optional(),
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
  notes: z.array(z.object({ text: z.string().min(1) })).optional(),
});

export type CollectionData = z.infer<typeof CollectionSchema>;
export type CollectionItem = z.infer<typeof CollectionItemSchema>;
export type CollectionMeta = z.infer<typeof DocumentMetaSchema>;
export type Issuer = z.infer<typeof IssuerSchema>;
export type Client = z.infer<typeof ClientSchema>;
export type Note = { text: string };
