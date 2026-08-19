'use client';

import { useForm } from '@tanstack/react-form';
import { useQueryClient } from '@tanstack/react-query';

import { toast } from '@/components/ui/toast';
import { defaultsFromIssuer } from '@/modules/issuers/components/issuer-form/issuer-form-defaults';
import {
  createIssuerApi,
  issuersQueryKeys,
  updateIssuerApi,
  type Issuer,
} from '@/modules/issuers/lib/issuers-api';
import { CreateIssuerSchema } from '@/modules/issuers/schemas/issuer/issuer-schema';

export function useIssuerFormSheet(input: {
  mode: 'create' | 'edit';
  issuer?: Issuer | null;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();

  const form = useForm({
    defaultValues: defaultsFromIssuer(input.issuer),
    validators: {
      onSubmit: CreateIssuerSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        const parsed = CreateIssuerSchema.parse(value);
        if (input.mode === 'create') {
          const created = await createIssuerApi(parsed);
          toast.add({
            title: 'Emisor creado',
            description: created.legalName,
            type: 'success',
          });
        } else if (input.issuer) {
          await updateIssuerApi(input.issuer.id, parsed);
          toast.add({
            title: 'Emisor actualizado',
            description: parsed.legalName,
            type: 'success',
          });
        }
        await queryClient.invalidateQueries({ queryKey: issuersQueryKeys.all });
        input.onOpenChange(false);
      } catch (error) {
        toast.add({
          title: input.mode === 'create' ? 'No se pudo crear' : 'No se pudo guardar',
          description: error instanceof Error ? error.message : 'Error desconocido',
          type: 'error',
        });
      }
    },
  });

  function resetForm(nextIssuer?: Issuer | null) {
    form.reset(defaultsFromIssuer(nextIssuer));
  }

  return { form, resetForm };
}
