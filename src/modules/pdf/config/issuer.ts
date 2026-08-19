import { z } from 'zod';

import { prisma } from '@/lib/prisma';
import { IssuerSchema } from '@/modules/pdf/types/shared';
import { getAssetDataUrl } from '@/modules/pdf/infrastructure/assets';

export class IssuerNotFoundError extends Error {
  constructor(documentId: string) {
    super(`No issuer found for document "${documentId}"`);
    this.name = 'IssuerNotFoundError';
  }
}

export class IncompleteIssuerError extends Error {
  constructor(issuerId: string, cause: unknown) {
    super(
      `Issuer "${issuerId}" is missing PDF-required contact fields (name/document/address/phone/email/website/signature)`,
      { cause },
    );
    this.name = 'IncompleteIssuerError';
  }
}

/**
 * Generic, non-identifying placeholder used only when a template is
 * rendered without a `documentId` — i.e. no real issuer can be resolved
 * from the DB (preview/mock rendering, or a generic `/api/pdf` caller that
 * posts a hand-built payload). Real document/quote rendering always goes
 * through `resolveIssuerForDocument` (see `services/render.tsx`). Replaces
 * the old `DEFAULT_ISSUER_RAW`, which bundled one developer's real personal
 * data into the shipped code (P6, fixed by the `issuer` DB table). Carries
 * no real identity — if this ever renders in a production PDF it is
 * immediately obvious the caller forgot to resolve a real issuer.
 */
const PLACEHOLDER_ISSUER = {
  name: 'Emisor sin configurar',
  document: 'N/A',
  address: 'Configura un emisor en Ajustes',
  phone: '+57 000 0000000',
  email: 'sin-configurar@example.com',
  website: 'https://example.com',
  signature: {
    imageUrl: '/pdf/firma.png',
    note: 'Emisor de ejemplo — configura uno real en Ajustes > Emisores.',
  },
} as const;

export const defaultIssuer = IssuerSchema.parse(PLACEHOLDER_ISSUER);

/**
 * Override parcial del emisor. Permite sobreescribir solo los campos necesarios
 * manteniendo el resto de la configuración por defecto.
 *
 * Sanctioned fallback used by `services/render.tsx` when a render request
 * carries no `documentId` (no real issuer to resolve). Real per-document
 * rendering never calls this — it calls `resolveIssuerForDocument` instead.
 */
export function resolveIssuer(
  override?: Partial<z.infer<typeof IssuerSchema>>,
): z.infer<typeof IssuerSchema> {
  if (!override) return defaultIssuer;
  return IssuerSchema.parse({ ...defaultIssuer, ...override });
}

function formatTaxId(input: {
  taxIdType: string;
  taxIdNumber: string;
  taxIdDv: string | null;
}): string {
  const label = input.taxIdType.toUpperCase();
  const dv = input.taxIdDv ? `-${input.taxIdDv}` : '';
  return `${label} ${input.taxIdNumber}${dv}`;
}

/**
 * Resolves the real `Issuer` row that owns a document, from the database,
 * and validates it against `IssuerSchema` (fail-fast on incomplete data —
 * same posture the old hardcoded constant had). This is the real
 * replacement for `DEFAULT_ISSUER_RAW` (P6): issuer identity now lives in
 * the `issuer` table, keyed by `document.issuerId`, not in source code.
 */
export async function resolveIssuerForDocument(
  documentId: string,
): Promise<z.infer<typeof IssuerSchema>> {
  const document = await prisma.document.findUnique({
    where: { id: documentId },
    select: {
      issuer: {
        select: {
          id: true,
          legalName: true,
          taxIdType: true,
          taxIdNumber: true,
          taxIdDv: true,
          email: true,
          phone: true,
          website: true,
          addressLine: true,
          city: true,
          logoUrl: true,
          signatureImageUrl: true,
          signatureNote: true,
        },
      },
    },
  });

  if (!document?.issuer) {
    throw new IssuerNotFoundError(documentId);
  }

  const { issuer } = document;
  const raw = {
    name: issuer.legalName,
    document: formatTaxId(issuer),
    address: [issuer.addressLine, issuer.city].filter(Boolean).join(', '),
    phone: issuer.phone ?? '',
    email: issuer.email ?? '',
    website: issuer.website ?? '',
    logoUrl: issuer.logoUrl,
    signature:
      issuer.signatureImageUrl && issuer.signatureNote
        ? { imageUrl: issuer.signatureImageUrl, note: issuer.signatureNote }
        : undefined,
  };

  const parsed = IssuerSchema.safeParse(raw);
  if (!parsed.success) {
    throw new IncompleteIssuerError(issuer.id, parsed.error);
  }
  return parsed.data;
}

/**
 * URL del logo del emisor, lista para usar en componentes PDF. Pass the
 * resolved issuer's `logoUrl` when available; falls back to the bundled
 * asset otherwise (no issuer, or issuer with no logo uploaded yet).
 * Sole caller: `layouts/document-layout.tsx`, fed `issuer.logoUrl` from the
 * already-resolved `Issuer` prop.
 */
export function getIssuerLogoUrl(logoUrl?: string | null): string {
  return logoUrl ?? getAssetDataUrl('public/pdf/logo.svg');
}
