import { QuoteFormPage } from '@/modules/quotes/components/quote-form/quote-form-page';

type EditQuotePageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditQuotePage({ params }: EditQuotePageProps) {
  const { id } = await params;
  return <QuoteFormPage mode="edit" quoteId={id} />;
}
