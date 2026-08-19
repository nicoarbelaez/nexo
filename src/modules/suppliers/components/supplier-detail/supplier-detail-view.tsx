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
import { SupplierDetailProfile } from '@/modules/suppliers/components/supplier-detail/supplier-detail-profile';
import { SupplierFormSheet } from '@/modules/suppliers/components/supplier-form/supplier-form-sheet';
import {
  fetchSupplier,
  softDeleteSupplierApi,
  suppliersQueryKeys,
} from '@/modules/suppliers/lib/suppliers-api';
import { useEntityBreadcrumb } from '@/shared/navigation/breadcrumb/use-entity-breadcrumb';

type SupplierDetailViewProps = {
  supplierId: string;
};

export function SupplierDetailView({ supplierId }: SupplierDetailViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const editOpen = searchParams.get('edit') === '1';

  const query = useQuery({
    queryKey: suppliersQueryKeys.detail(supplierId),
    queryFn: () => fetchSupplier(supplierId),
  });

  useEntityBreadcrumb(
    query.data ? `/suppliers/${supplierId}` : null,
    query.data?.displayName ?? null,
  );

  const deleteMutation = useMutation({
    mutationFn: () => softDeleteSupplierApi(supplierId),
    onSuccess: async () => {
      toast.add({
        title: 'Proveedor eliminado',
        description: 'El registro quedó archivado.',
        type: 'success',
      });
      queryClient.removeQueries({
        queryKey: suppliersQueryKeys.detail(supplierId),
      });
      await queryClient.invalidateQueries({ queryKey: suppliersQueryKeys.all });
      router.push('/suppliers');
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
    router.replace(
      qs ? `/suppliers/${supplierId}?${qs}` : `/suppliers/${supplierId}`,
      { scroll: false },
    );
  }

  if (query.isLoading) {
    return <Skeleton className="h-96 w-full rounded-xl" />;
  }

  if (query.isError || !query.data) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {query.error instanceof Error
          ? query.error.message
          : 'Proveedor no encontrado'}
      </p>
    );
  }

  const supplier = query.data;

  return (
    <div className="max-w-2xl">
      <SupplierDetailProfile
        supplier={supplier}
        onEdit={() => setEditOpen(true)}
        onDelete={() => setConfirmOpen(true)}
        deleting={deleteMutation.isPending}
      />

      <SupplierFormSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        supplier={supplier}
      />

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar proveedor?</AlertDialogTitle>
            <AlertDialogDescription>
              El proveedor dejará de aparecer en tus listas. Los pagos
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
