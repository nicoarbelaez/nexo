import { z } from 'zod';

/**
 * The shape stored in `document.clientSnapshot` (JsonB). Captured ONLY
 * inside `issueDocument()` (task 6.3), never on a draft save — that is what
 * makes a later client edit not retroact onto an already-issued document
 * (design §7.2, spec "Client snapshot immutability").
 */
export const ClientSnapshotSchema = z.object({
  displayName: z.string(),
  legalName: z.string().nullable(),
  tradeName: z.string().nullable(),
  primaryContactName: z.string().nullable(),
  taxIdType: z.enum(['nit', 'cc', 'ce', 'other']),
  taxIdNumber: z.string(),
  taxIdDv: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  addressLine: z.string().nullable(),
  city: z.string().nullable(),
  region: z.string().nullable(),
  postalCode: z.string().nullable(),
  country: z.string(),
});

export type ClientSnapshot = z.infer<typeof ClientSnapshotSchema>;

/** Parses `document.clientSnapshot` (unknown JSON) back into a typed snapshot. */
export function parseClientSnapshot(value: unknown): ClientSnapshot | null {
  if (value == null) return null;
  const result = ClientSnapshotSchema.safeParse(value);
  return result.success ? result.data : null;
}
