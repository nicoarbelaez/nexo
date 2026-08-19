'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toast';
import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';
import { QuoteFormBody } from '@/modules/quotes/components/quote-form/quote-form-body';
import { useQuoteForm } from '@/modules/quotes/components/quote-form/use-quote-form';
import {
  createQuoteVersionApi,
  fetchQuote,
  quotesQueryKeys,
} from '@/modules/quotes/lib/quotes-api';
import { useEntityBreadcrumb } from '@/shared/navigation/breadcrumb/use-entity-breadcrumb';
import { PageContent } from '@/shared/page/page-content/page-content';
import { buttonLinkProps } from '@/shared/ui/button-link-props';

type QuoteFormPageProps = {
  mode: 'create' | 'edit';
  quoteId?: string;
  clientId?: string;
  hideHeading?: boolean;
};

export function QuoteFormPage({
  mode,
  quoteId,
  clientId,
  hideHeading = false,
}: QuoteFormPageProps) {
  const quoteQuery = useQuery({
    queryKey: quotesQueryKeys.detail(quoteId ?? ''),
    queryFn: () => fetchQuote(quoteId!),
    enabled: mode === 'edit' && Boolean(quoteId),
  });

  if (mode === 'edit' && quoteQuery.isLoading) {
    return (
      <PageContent variant="centered" padded={false} className="max-w-4xl gap-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96 w-full" />
      </PageContent>
    );
  }

  if (mode === 'edit' && (quoteQuery.isError || !quoteQuery.data)) {
    return (
      <PageContent variant="centered" padded={false} className="max-w-4xl">
        <p className="text-sm text-destructive" role="alert">
          {quoteQuery.error instanceof Error
            ? quoteQuery.error.message
            : 'Cotización no encontrada'}
        </p>
      </PageContent>
    );
  }

  if (mode === 'edit' && quoteQuery.data && quoteQuery.data.status !== 'draft') {
    return <QuoteIssuedNotice quoteId={quoteQuery.data.id} />;
  }

  return (
    <QuoteFormPageInner
      mode={mode}
      clientId={clientId}
      quote={quoteQuery.data}
      hideHeading={hideHeading}
    />
  );
}

function QuoteFormPageInner({
  mode,
  clientId,
  quote,
  hideHeading,
}: {
  mode: 'create' | 'edit';
  clientId?: string;
  quote?: DocumentDto;
  hideHeading: boolean;
}) {
  useEntityBreadcrumb(
    quote ? `/quotes/${quote.id}` : null,
    quote?.title ?? null,
  );
  const { form } = useQuoteForm({ mode, quote, clientId });
  const cancelHref =
    mode === 'edit' && quote ? `/quotes/${quote.id}` : '/quotes';

  const formElement = (
    <form
      noValidate
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <QuoteFormBody
        form={form}
        lockedClientId={mode === 'create' ? clientId : undefined}
        mode={mode}
      />

      <div className="flex flex-row flex-wrap justify-end gap-2 border-t border-border pt-4">
        <Button
          type="button"
          variant="outline"
          className="min-w-28"
          {...buttonLinkProps}
          render={<Link href={cancelHref} />}
        >
          Cancelar
        </Button>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <Button
              type="submit"
              className="min-w-28"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Guardando…' : 'Guardar'}
            </Button>
          )}
        </form.Subscribe>
      </div>
    </form>
  );

  if (hideHeading) return formElement;

  return (
    <PageContent variant="centered" padded={false} className="max-w-4xl gap-6">
      <div className="space-y-1">
        <h1 className="font-sans text-2xl font-bold tracking-tight sm:text-3xl">
          {mode === 'create' ? 'Nueva cotización' : 'Editar cotización'}
        </h1>
        <p className="text-sm text-muted-foreground">
          Completa los datos, ítems y vigencia antes de emitir.
        </p>
      </div>
      {formElement}
    </PageContent>
  );
}

function QuoteIssuedNotice({ quoteId }: { quoteId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const versionMutation = useMutation({
    mutationFn: () => createQuoteVersionApi(quoteId),
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: quotesQueryKeys.all });
      toast.add({
        title: 'Nueva versión creada',
        description: 'Puedes editar el borrador de la nueva versión.',
        type: 'success',
      });
      router.replace(`/quotes/${created.id}/edit`);
    },
    onError: (error: unknown) => {
      toast.add({
        title: 'No se pudo crear la versión',
        description:
          error instanceof Error ? error.message : 'Error desconocido',
        type: 'error',
      });
    },
  });

  return (
    <PageContent variant="centered" padded={false} className="max-w-4xl gap-4">
      <h1 className="font-sans text-2xl font-semibold tracking-tight">
        Documento no editable
      </h1>
      <p className="text-sm text-muted-foreground">
        Esta cotización ya fue emitida. Para modificarla debes crear una nueva
        versión en borrador.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          className="min-h-11"
          disabled={versionMutation.isPending}
          onClick={() => versionMutation.mutate()}
        >
          {versionMutation.isPending
            ? 'Creando versión…'
            : 'Crear nueva versión'}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          onClick={() => router.push(`/quotes/${quoteId}`)}
        >
          Volver al detalle
        </Button>
      </div>
    </PageContent>
  );
}
