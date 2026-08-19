'use client';

import Link from 'next/link';
import { FileTextIcon, PlusIcon } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { QuoteStatusBadge } from '@/modules/quotes/components/quote-detail/quote-status-badge';
import { formatMoney } from '@/shared/money/format-money';
import { moneyFromWire } from '@/shared/money/money-serialization';
import { formatQuoteNumber } from '@/modules/quotes/components/quotes/format/format-quote-number';
import {
  fetchQuotes,
  quotesQueryKeys,
} from '@/modules/quotes/lib/quotes-api';
import { buttonLinkProps } from '@/shared/ui/button-link-props';

type ClientDetailAssociationsProps = {
  clientId: string;
};

export function ClientDetailAssociations({
  clientId,
}: ClientDetailAssociationsProps) {
  // This panel only previews the client's most recent quotes, so a generous
  // page size is enough — it does not need the full paginated list.
  const associationsQuery = { clientId, perPage: 50 };
  const query = useQuery({
    queryKey: quotesQueryKeys.list(associationsQuery),
    queryFn: () => fetchQuotes(associationsQuery),
  });

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-sans text-lg font-semibold tracking-tight">
          Asociados
        </h2>
        <Button
          type="button"
          variant="outline"
          {...buttonLinkProps}
          render={<Link href={`/quotes/new?clientId=${clientId}`} />}
        >
          <PlusIcon className="size-4" aria-hidden />
          Nueva
        </Button>
      </div>

      {query.isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-14 w-full rounded-lg" />
          <Skeleton className="h-14 w-full rounded-lg" />
        </div>
      ) : null}

      {query.isError ? (
        <p className="text-sm text-destructive" role="alert">
          {query.error instanceof Error
            ? query.error.message
            : 'No se pudieron cargar las cotizaciones'}
        </p>
      ) : null}

      {!query.isLoading &&
      !query.isError &&
      (query.data?.data.length ?? 0) === 0 ? (
        <Empty className="border border-dashed border-border bg-card py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileTextIcon aria-hidden />
            </EmptyMedia>
            <EmptyTitle>Sin cotizaciones aún</EmptyTitle>
            <EmptyDescription>
              Crea una cotización asociada a este cliente.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              {...buttonLinkProps}
              render={<Link href={`/quotes/new?clientId=${clientId}`} />}
            >
              Crear cotización
            </Button>
          </EmptyContent>
        </Empty>
      ) : null}

      {!query.isLoading && (query.data?.data.length ?? 0) > 0 ? (
        <ul className="space-y-2">
          {query.data!.data.map((quote) => (
            <li key={quote.id}>
              <Link
                href={`/quotes/${quote.id}`}
                className="flex min-h-14 items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-3 transition-colors hover:bg-muted/40"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate font-medium">
                    <span className="font-mono text-sm text-muted-foreground">
                      {formatQuoteNumber(quote.number)}
                    </span>{' '}
                    {quote.title}
                  </p>
                  <p className="font-mono text-xs tabular-nums text-muted-foreground">
                    {formatMoney(moneyFromWire(quote.total).toNumber())}
                  </p>
                </div>
                <QuoteStatusBadge status={quote.effectiveStatus} />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
