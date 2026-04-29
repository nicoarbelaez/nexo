import { z } from 'zod';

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

export const SignatureSchema = z.object({
  imageUrl: z.string().min(1),
  note: z.string().min(1),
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
});

export const CollectionMetaSchema = z.object({
  number: z.string().min(1),
  date: z.string().min(1),
  city: z.string().min(1),
  concept: z.string().min(1),
  signature: SignatureSchema.optional(),
});

export const NoteSchema = z.object({
  text: z.string().min(1),
});

export const CollectionSchema = z.object({
  issuer: IssuerSchema,
  invoice: CollectionMetaSchema,
  client: ClientSchema,
  items: z.array(CollectionItemSchema).min(1),
  notes: z.array(NoteSchema).optional(),
});

export type CollectionData = z.infer<typeof CollectionSchema>;
export type CollectionItem = z.infer<typeof CollectionItemSchema>;
export type Issuer = z.infer<typeof IssuerSchema>;
export type Client = z.infer<typeof ClientSchema>;
export type Note = z.infer<typeof NoteSchema>;
