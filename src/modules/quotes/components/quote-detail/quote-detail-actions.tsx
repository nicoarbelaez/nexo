'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { canTransition } from '@/modules/documents/lib/status/can-transition';
import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';
import {
  createQuoteVersionApi,
  duplicateQuoteApi,
  quotesQueryKeys,
  softDeleteQuoteApi,
  transitionQuoteStatusApi,
} from '@/modules/quotes/lib/quotes-api';
import { buttonLinkProps } from '@/shared/ui/button-link-props';

type QuoteDetailActionsProps = {
  quote: DocumentDto;
};

type ConfirmKind = 'emit' | 'reject' | 'delete' | null;

export function QuoteDetailActions({ quote }: QuoteDetailActionsProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [confirm, setConfirm] = useState<ConfirmKind>(null);
  const quoteId = quote.id;

  function onError(title: string) {
    return (error: unknown) => {
      toast.add({
        title,
        description:
          error instanceof Error ? error.message : 'Error desconocido',
        type: 'error',
      });
    };
  }

  async function invalidate() {
    await queryClient.invalidateQueries({ queryKey: quotesQueryKeys.all });
    await queryClient.invalidateQueries({
      queryKey: quotesQueryKeys.detail(quoteId),
    });
  }

  const emitMutation = useMutation({
    mutationFn: () => transitionQuoteStatusApi(quoteId, 'sent'),
    onSuccess: async () => {
      toast.add({ title: 'Cotización emitida', type: 'success' });
      await invalidate();
      setConfirm(null);
    },
    onError: onError('No se pudo emitir'),
  });

  const rejectMutation = useMutation({
    mutationFn: () => transitionQuoteStatusApi(quoteId, 'rejected'),
    onSuccess: async () => {
      toast.add({ title: 'Cotización rechazada', type: 'success' });
      await invalidate();
      setConfirm(null);
    },
    onError: onError('No se pudo rechazar'),
  });

  const deleteMutation = useMutation({
    mutationFn: () => softDeleteQuoteApi(quoteId),
    onSuccess: async () => {
      toast.add({ title: 'Cotización eliminada', type: 'success' });
      queryClient.removeQueries({ queryKey: quotesQueryKeys.detail(quoteId) });
      await queryClient.invalidateQueries({ queryKey: quotesQueryKeys.all });
      router.push('/quotes');
    },
    onError: onError('No se pudo eliminar'),
  });

  const duplicateMutation = useMutation({
    mutationFn: () => duplicateQuoteApi(quoteId),
    onSuccess: async (created) => {
      toast.add({ title: 'Cotización duplicada', type: 'success' });
      await queryClient.invalidateQueries({ queryKey: quotesQueryKeys.all });
      router.push(`/quotes/${created.id}`);
    },
    onError: onError('No se pudo duplicar'),
  });

  const versionMutation = useMutation({
    mutationFn: () => createQuoteVersionApi(quoteId),
    onSuccess: async (created) => {
      toast.add({ title: 'Nueva versión creada', type: 'success' });
      await queryClient.invalidateQueries({ queryKey: quotesQueryKeys.all });
      router.push(`/quotes/${created.id}/edit`);
    },
    onError: onError('No se pudo crear la versión'),
  });

  const isDraft = quote.status === 'draft';
  const canEmit = canTransition(quote.status, 'sent');
  const canReject = canTransition(quote.status, 'rejected');
  const pending =
    emitMutation.isPending ||
    rejectMutation.isPending ||
    deleteMutation.isPending ||
    duplicateMutation.isPending ||
    versionMutation.isPending;

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {canEmit ? (
          <Button
            type="button"
            disabled={pending}
            onClick={() => setConfirm('emit')}
          >
            Emitir
          </Button>
        ) : null}
        {isDraft ? (
          <Button
            type="button"
            variant="outline"
            {...buttonLinkProps}
            render={<Link href={`/quotes/${quote.id}/edit`} />}
          >
            Editar
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => versionMutation.mutate()}
          >
            Editar
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => duplicateMutation.mutate()}
        >
          Duplicar
        </Button>
        {!isDraft ? (
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => versionMutation.mutate()}
          >
            Nueva versión
          </Button>
        ) : null}
        {canReject ? (
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => setConfirm('reject')}
          >
            Rechazar
          </Button>
        ) : null}
        {isDraft ? (
          <Button
            type="button"
            variant="destructive"
            disabled={pending}
            onClick={() => setConfirm('delete')}
          >
            Eliminar
          </Button>
        ) : null}
      </div>

      <AlertDialog
        open={confirm != null}
        onOpenChange={(open) => {
          if (!open) setConfirm(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm === 'emit'
                ? '¿Emitir cotización?'
                : confirm === 'reject'
                  ? '¿Rechazar cotización?'
                  : '¿Eliminar cotización?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm === 'emit'
                ? 'Se congela el snapshot del cliente y los totales.'
                : confirm === 'reject'
                  ? 'La cotización pasará a rechazada.'
                  : 'Soft-delete del borrador.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Volver</AlertDialogCancel>
            <AlertDialogAction
              variant={confirm === 'emit' ? 'default' : 'destructive'}
              onClick={() => {
                if (confirm === 'emit') emitMutation.mutate();
                else if (confirm === 'reject') rejectMutation.mutate();
                else if (confirm === 'delete') deleteMutation.mutate();
              }}
            >
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
