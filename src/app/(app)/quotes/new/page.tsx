import { QuoteFormPage } from '@/modules/quotes/components/quote-form/quote-form-page';
import { EntityListHeading } from '@/shared/lists/entity/entity-list-heading';
import { PageContent } from '@/shared/page/page-content/page-content';

type NewQuotePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstSearchParam(
  value: string | string[] | undefined,
): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

export default async function NewQuotePage({ searchParams }: NewQuotePageProps) {
  const params = await searchParams;
  const clientId = firstSearchParam(params.clientId);

  return (
    <PageContent variant="centered" padded={false} className="max-w-4xl">
      <EntityListHeading
        title="Nueva cotización"
        description="Completa los datos, ítems y vigencia antes de emitir."
      />
      <QuoteFormPage mode="create" clientId={clientId} hideHeading />
    </PageContent>
  );
}
