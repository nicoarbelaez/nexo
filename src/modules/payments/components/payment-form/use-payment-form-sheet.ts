'use client';

import { useForm } from '@tanstack/react-form';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { toast } from '@/components/ui/toast';
import { clientsQueryKeys, fetchClients } from '@/modules/clients/lib/clients-api';
import { fetchIssuers, issuersQueryKeys } from '@/modules/issuers/lib/issuers-api';
import { defaultPaymentFormValues } from '@/modules/payments/components/payment-form/payment-form-defaults';
import { createPaymentApi, paymentsQueryKeys } from '@/modules/payments/lib/payments-api';
import { CreatePaymentSchema } from '@/modules/payments/schemas/payment';
import {
  fetchSuppliers,
  suppliersQueryKeys,
} from '@/modules/suppliers/lib/suppliers-api';

const ACTIVE_CLIENTS_QUERY = { status: 'active' as const, perPage: 100 };
const SUPPLIERS_QUERY = { perPage: 100 };

export function usePaymentFormSheet(input: { onOpenChange: (open: boolean) => void }) {
  const queryClient = useQueryClient();

  const { data: issuers } = useQuery({
    queryKey: issuersQueryKeys.list(),
    queryFn: fetchIssuers,
  });
  const { data: clients } = useQuery({
    queryKey: clientsQueryKeys.list(ACTIVE_CLIENTS_QUERY),
    queryFn: () => fetchClients(ACTIVE_CLIENTS_QUERY),
  });
  const { data: suppliers } = useQuery({
    queryKey: suppliersQueryKeys.list(SUPPLIERS_QUERY),
    queryFn: () => fetchSuppliers(SUPPLIERS_QUERY),
  });

  const form = useForm({
    defaultValues: defaultPaymentFormValues(),
    validators: {
      onSubmit: CreatePaymentSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        const parsed = CreatePaymentSchema.parse(value);
        const created = await createPaymentApi(parsed);
        toast.add({
          title: 'Pago registrado',
          description: created.amount,
          type: 'success',
        });
        await queryClient.invalidateQueries({ queryKey: paymentsQueryKeys.all });
        input.onOpenChange(false);
      } catch (error) {
        toast.add({
          title: 'No se pudo registrar el pago',
          description:
            error instanceof Error ? error.message : 'Error desconocido',
          type: 'error',
        });
      }
    },
  });

  function resetForm() {
    form.reset(defaultPaymentFormValues());
  }

  return {
    form,
    resetForm,
    issuers: issuers ?? [],
    clients: clients?.data ?? [],
    suppliers: suppliers?.data ?? [],
  };
}
