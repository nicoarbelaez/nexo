import { NextResponse } from 'next/server';
import { z } from 'zod';
import { generatePDF } from '@/pdf/generate';
import { CollectionSchema } from '@/pdf/schemas/collection';
import { QuoteSchema } from '@/pdf/schemas/quote';
import { renderCollectionHTML, renderQuoteHTML } from '@/pdf/render';
import {
  type TemplateKey,
  isTemplateKey,
  TEMPLATE_KEYS,
} from '@/lib/templates';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TemplateEntry<T = any> = {
  schema: z.ZodType<T>;
  render: (data: T) => Promise<string>;
  filename: string;
};

const TEMPLATES: Record<TemplateKey, TemplateEntry> = {
  collection: {
    schema: CollectionSchema,
    render: renderCollectionHTML,
    filename: 'cuenta-de-cobro.pdf',
  },
  quote: {
    schema: QuoteSchema,
    render: renderQuoteHTML,
    filename: 'presupuesto.pdf',
  },
};

export async function POST(req: Request) {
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

  const entry = TEMPLATES[raw];
  const body = await req.json();
  const result = entry.schema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: result.error.issues }, { status: 400 });
  }

  const html = await entry.render(result.data);
  const pdf = await generatePDF(html);

  return new Response(pdf.buffer as ArrayBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename=${entry.filename}`,
    },
  });
}
