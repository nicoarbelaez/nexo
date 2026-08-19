'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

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
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toast';
import { ClientDetailAssociations } from '@/modules/clients/components/client-detail/client-detail-associations';
import { ClientDetailProfile } from '@/modules/clients/components/client-detail/client-detail-profile';
import { ClientFormSheet } from '@/modules/clients/components/client-form/client-form-sheet';
import {
  clientsQueryKeys,
  fetchClient,
  softDeleteClientApi,
} from '@/modules/clients/lib/clients-api';
import { useEntityBreadcrumb } from '@/shared/navigation/breadcrumb/use-entity-breadcrumb';

type ClientDetailViewProps = {
  clientId: string;
};

export function ClientDetailView({ clientId }: ClientDetailViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const editOpen = searchParams.get('edit') === '1';

  const query = useQuery({
    queryKey: clientsQueryKeys.detail(clientId),
    queryFn: () => fetchClient(clientId),
  });

  useEntityBreadcrumb(
    query.data ? `/clients/${clientId}` : null,
    query.data?.displayName ?? null,
  );

  const deleteMutation = useMutation({
    mutationFn: () => softDeleteClientApi(clientId),
    onSuccess: async () => {
      toast.add({
        title: 'Cliente eliminado',
        description: 'El registro quedó archivado.',
        type: 'success',
      });
      queryClient.removeQueries({
        queryKey: clientsQueryKeys.detail(clientId),
      });
      await queryClient.invalidateQueries({ queryKey: clientsQueryKeys.all });
      router.push('/clients');
    },
    onError: (error) => {
      toast.add({
        title: 'No se pudo eliminar',
        description:
          error instanceof Error ? error.message : 'Error desconocido',
        type: 'error',
      });
    },
  });

  function setEditOpen(open: boolean) {
    const params = new URLSearchParams(searchParams.toString());
    if (open) params.set('edit', '1');
    else params.delete('edit');
    const qs = params.toString();
    // Keep inset scroll position when toggling the edit sheet deeplink.
    router.replace(
      qs ? `/clients/${clientId}?${qs}` : `/clients/${clientId}`,
      { scroll: false },
    );
  }

  if (query.isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-96 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (query.isError || !query.data) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {query.error instanceof Error
          ? query.error.message
          : 'Cliente no encontrado'}
      </p>
    );
  }

  const client = query.data;

  return (
    <div className="grid gap-8 md:grid-cols-2 md:items-start">
      <ClientDetailProfile
        client={client}
        onEdit={() => setEditOpen(true)}
        onDelete={() => setConfirmOpen(true)}
        deleting={deleteMutation.isPending}
      />
      <ClientDetailAssociations clientId={client.id} />

      <ClientFormSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        client={client}
      />

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar cliente?</AlertDialogTitle>
            <AlertDialogDescription>
              El cliente dejará de aparecer en tus listas. Las cotizaciones
              existentes no se perderán.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => deleteMutation.mutate()}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
