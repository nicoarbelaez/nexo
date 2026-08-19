import { renderCollectionHTML, renderQuoteHTML } from '@/modules/pdf/services/render';
import { mockCollection } from '@/modules/pdf/tests/fixtures/collection';
import { mockQuote } from '@/modules/pdf/tests/fixtures/quote';
import { isTemplateKey, type TemplateKey } from '@/modules/pdf/constants/templates';

async function renderByKey(key: TemplateKey): Promise<string> {
  switch (key) {
    case 'collection':
      return renderCollectionHTML(mockCollection);
    case 'quote':
      return renderQuoteHTML(mockQuote);
  }
}

export default async function PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const { template } = await searchParams;
  const key = isTemplateKey(template) ? template : 'collection';
  const html = await renderByKey(key);

  return (
    <iframe
      title="Vista previa PDF"
      srcDoc={html}
      className="min-h-[70dvh] w-full flex-1 rounded-lg border border-border"
    />
  );
}
