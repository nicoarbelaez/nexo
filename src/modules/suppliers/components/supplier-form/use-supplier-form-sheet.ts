'use client';

import { useForm } from '@tanstack/react-form';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { toast } from '@/components/ui/toast';
import { defaultsFromSupplier } from '@/modules/suppliers/components/supplier-form/supplier-form-defaults';
import {
  createSupplierApi,
  suppliersQueryKeys,
  updateSupplierApi,
} from '@/modules/suppliers/lib/suppliers-api';
import type { SupplierDto } from '@/modules/suppliers/mappers/supplier-mapper';
import { CreateSupplierSchema } from '@/modules/suppliers/schemas/supplier';
import { fetchIssuers, issuersQueryKeys } from '@/modules/issuers/lib/issuers-api';

export function useSupplierFormSheet(input: {
  mode: 'create' | 'edit';
  supplier?: SupplierDto | null;
  onOpenChange: (open: boolean) => void;
  onCreated?: (supplier: SupplierDto) => void;
}) {
  const queryClient = useQueryClient();

  // Only relevant for `mode === 'create'` — the selector renders solely when
  // 2+ issuers exist (single-issuer installs auto-default server-side).
  const { data: issuers } = useQuery({
    queryKey: issuersQueryKeys.list(),
    queryFn: fetchIssuers,
    enabled: input.mode === 'create',
  });

  const form = useForm({
    defaultValues: defaultsFromSupplier(input.supplier),
    validators: {
      onSubmit: CreateSupplierSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        const parsed = CreateSupplierSchema.parse(value);
        if (input.mode === 'create') {
          const created = await createSupplierApi(parsed);
          toast.add({
            title: 'Proveedor creado',
            description: created.displayName,
            type: 'success',
          });
          await queryClient.invalidateQueries({
            queryKey: suppliersQueryKeys.all,
          });
          if (input.onCreated) {
            input.onCreated(created);
          } else {
            input.onOpenChange(false);
          }
          return;
        }

        if (!input.supplier) return;
        await updateSupplierApi(input.supplier.id, parsed);
        toast.add({
          title: 'Proveedor actualizado',
          description: input.supplier.displayName,
          type: 'success',
        });
        await queryClient.invalidateQueries({
          queryKey: suppliersQueryKeys.all,
        });
        await queryClient.invalidateQueries({
          queryKey: suppliersQueryKeys.detail(input.supplier.id),
        });
        input.onOpenChange(false);
      } catch (error) {
        toast.add({
          title:
            input.mode === 'create' ? 'No se pudo crear' : 'No se pudo guardar',
          description:
            error instanceof Error ? error.message : 'Error desconocido',
          type: 'error',
        });
      }
    },
  });

  function resetForm(nextSupplier?: SupplierDto | null) {
    form.reset(defaultsFromSupplier(nextSupplier));
  }

  return { form, resetForm, issuers: issuers ?? [] };
}
