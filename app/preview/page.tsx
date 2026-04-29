import { renderCollectionHTML, renderQuoteHTML } from '@/pdf/render';
import { mockCollection } from '@/mock/collection';
import { mockQuote } from '@/mock/quote';
import { isTemplateKey, type TemplateKey } from '@/lib/templates';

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
      srcDoc={html}
      style={{ width: '100%', height: '100vh', border: 'none' }}
    />
  );
}
