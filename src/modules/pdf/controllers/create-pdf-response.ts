import { NextResponse } from 'next/server';

import {
  TEMPLATE_KEYS,
  isTemplateKey,
  type TemplateKey,
} from '@/modules/pdf/constants/templates';
import { generatePDF } from '@/modules/pdf/services/generate-pdf';
import {
  renderCollectionHTML,
  renderQuoteHTML,
} from '@/modules/pdf/services/render';
import { CollectionSchema } from '@/modules/pdf/types/collection';
import { QuoteSchema } from '@/modules/pdf/types/quote';

const FILENAMES: Record<TemplateKey, string> = {
  collection: 'cuenta-de-cobro.pdf',
  quote: 'presupuesto.pdf',
};

async function renderTemplateHtml(
  template: TemplateKey,
  body: unknown,
): Promise<{ html: string; filename: string } | { error: Response }> {
  if (template === 'collection') {
    const result = CollectionSchema.safeParse(body);
    if (!result.success) {
      return {
        error: NextResponse.json({ error: result.error.issues }, { status: 400 }),
      };
    }
    return {
      html: await renderCollectionHTML(result.data),
      filename: FILENAMES.collection,
    };
  }

  const result = QuoteSchema.safeParse(body);
  if (!result.success) {
    return {
      error: NextResponse.json({ error: result.error.issues }, { status: 400 }),
    };
  }
  return {
    html: await renderQuoteHTML(result.data),
    filename: FILENAMES.quote,
  };
}

export async function createPdfResponse(req: Request): Promise<Response> {
  const { searchParams } = new URL(req.url);
  const raw = searchParams.get('template') ?? 'collection';

  if (!isTemplateKey(raw)) {
    return NextResponse.json(
      {
        error: `Template "${raw}" not found. Available: ${TEMPLATE_KEYS.join(', ')}`,
      },
      { status: 404 },
    );
  }

  const body: unknown = await req.json();
  const rendered = await renderTemplateHtml(raw, body);
  if ('error' in rendered) {
    return rendered.error;
  }

  const pdf = await generatePDF(rendered.html);

  return new Response(Buffer.from(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename=${rendered.filename}`,
    },
  });
}
