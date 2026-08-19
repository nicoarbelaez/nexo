import { z } from 'zod';
import { parse, isValid, format } from 'date-fns';

export const DateSchema = z.string().refine(
  (value) => {
    const parsed = parse(value, 'dd-MM-yyyy', new Date());

    return isValid(parsed) && value === format(parsed, 'dd-MM-yyyy');
  },
  {
    message: `Invalid date format. Expected ${format(new Date(), 'dd-MM-yyyy')}`,
  },
);

export const SignatureSchema = z.object({
  imageUrl: z.string().min(1),
  note: z.string().min(1),
});

export const DocumentMetaSchema = z.object({
  number: z.coerce.number().int().positive(),
  date: DateSchema,
  city: z.string().min(1),
  concept: z.string().min(1),
});

/**
 * `position` has no equivalent column on the DB `Issuer` model (it
 * described a person's role, not a legal entity's) — kept optional so a
 * real DB-backed issuer can validate without it, and populated only when a
 * caller explicitly supplies it (e.g. a legacy in-memory override).
 */
export const IssuerSchema = z.object({
  name: z.string().min(1),
  document: z.string().min(1),
  address: z.string().min(1),
  phone: z.string().min(1),
  email: z.email(),
  website: z.url(),
  position: z.string().min(1).optional(),
  signature: SignatureSchema,
  /**
   * Uploaded logo URL for the resolved issuer. `null`/`undefined` means the
   * issuer has no logo yet — `getIssuerLogoUrl` falls back to the bundled
   * asset in that case.
   */
  logoUrl: z.string().min(1).nullable().optional(),
});

export const ClientSchema = z.object({
  company: z.string().min(1),
  name: z.string().min(1),
  taxId: z.string().min(1),
  address: z.string().min(1).optional(),
  email: z.email().optional(),
  contact: z.string().min(1),
  signature: SignatureSchema.optional(),
});

export type Client = z.infer<typeof ClientSchema>;
export type Issuer = z.infer<typeof IssuerSchema>;
export type Signature = z.infer<typeof SignatureSchema>;
export type DocumentMeta = z.infer<typeof DocumentMetaSchema>;
