import type { ReactElement } from 'react';
import {
  CollectionSchema,
  type CollectionData,
} from '@/modules/pdf/types/collection';
import { QuoteSchema, type QuoteData } from '@/modules/pdf/types/quote';
import type { Issuer } from '@/modules/pdf/types/shared';
import { CollectionTemplate } from '@/modules/pdf/components/templates/collection-template';
import { QuoteTemplate } from '@/modules/pdf/components/templates/quote-template';
import { getTailwindCSS } from '@/modules/pdf/styles/tailwind';
import { resolveIssuer, resolveIssuerForDocument } from '@/modules/pdf/config/issuer';

/**
 * Single issuer-resolution point for both templates: real per-document
 * issuer when `documentId` is present, the placeholder fallback otherwise
 * (preview page, generic `/api/pdf` callers with a hand-built payload).
 */
async function resolveTemplateIssuer(
  documentId: string | undefined,
  override: Partial<Issuer> | undefined,
): Promise<Issuer> {
  if (documentId) {
    return resolveIssuerForDocument(documentId);
  }
  return resolveIssuer(override);
}

async function renderHTML(element: ReactElement): Promise<string> {
  // turbopackIgnore: skip bundling — resolved at runtime via Node.js require.
  // Needed because Next.js App Router forbids static imports of react-dom/server.
  const { renderToStaticMarkup } = await import(
    /* turbopackIgnore: true */ 'react-dom/server'
  );

  const content = renderToStaticMarkup(element);
  const css = getTailwindCSS();

  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>${css}</style>
  </head>
  <body>${content}</body>
</html>`;
}

export async function renderCollectionHTML(data: CollectionData): Promise<string> {
  const validated = CollectionSchema.parse(data);
  const issuer = await resolveTemplateIssuer(validated.documentId, validated.issuer);
  return renderHTML(<CollectionTemplate {...validated} issuer={issuer} />);
}

export async function renderQuoteHTML(data: QuoteData): Promise<string> {
  const validated = QuoteSchema.parse(data);
  const issuer = await resolveTemplateIssuer(validated.documentId, validated.issuer);
  return renderHTML(<QuoteTemplate {...validated} issuer={issuer} />);
}
