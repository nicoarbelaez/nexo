import type { ReactElement } from 'react';
import type { CollectionData } from './schemas/collection';
import { type QuoteData } from './schemas/quote';
import { CollectionTemplate } from './templates/CollectionTemplate';
import { QuoteTemplate } from './templates/QuoteTemplate';
import { getTailwindCSS } from './tailwind';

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

export function renderCollectionHTML(data: CollectionData): Promise<string> {
  return renderHTML(<CollectionTemplate {...data} />);
}

export function renderQuoteHTML(data: QuoteData): Promise<string> {
  return renderHTML(<QuoteTemplate {...data} />);
}
