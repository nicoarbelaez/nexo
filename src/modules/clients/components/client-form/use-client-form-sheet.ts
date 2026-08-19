'use client';

import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { toast } from '@/components/ui/toast';
import { defaultsFromClient } from '@/modules/clients/components/client-form/client-form-defaults';
import {
  createClientApi,
  clientsQueryKeys,
  updateClientApi,
  uploadClientLogoApi,
} from '@/modules/clients/lib/clients-api';
import type { ClientDto } from '@/modules/clients/mappers/client-mapper';
import { CreateClientSchema } from '@/modules/clients/schemas/client';
import { fetchIssuers, issuersQueryKeys } from '@/modules/issuers/lib/issuers-api';

export function useClientFormSheet(input: {
  mode: 'create' | 'edit';
  client?: ClientDto | null;
  onOpenChange: (open: boolean) => void;
  onCreated?: (client: ClientDto) => void;
}) {
  const queryClient = useQueryClient();
  const [logoFile, setLogoFile] = useState<File | null>(null);

  // Only relevant for `mode === 'create'` — the selector renders solely when
  // 2+ issuers exist (single-issuer installs auto-default server-side).
  const { data: issuers } = useQuery({
    queryKey: issuersQueryKeys.list(),
    queryFn: fetchIssuers,
    enabled: input.mode === 'create',
  });

  const form = useForm({
    defaultValues: defaultsFromClient(input.client),
    validators: {
      onSubmit: CreateClientSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        const parsed = CreateClientSchema.parse(value);
        if (input.mode === 'create') {
          const created = await createClientApi(parsed);
          if (logoFile) {
            await uploadClientLogoApi(created.id, logoFile);
          }
          toast.add({
            title: 'Cliente creado',
            description: created.displayName,
            type: 'success',
          });
          await queryClient.invalidateQueries({
            queryKey: clientsQueryKeys.all,
          });
          // onCreated owns navigation (e.g. push to detail). Calling
          // onOpenChange(false) after would replace URL back to /clients.
          if (input.onCreated) {
            input.onCreated(created);
          } else {
            input.onOpenChange(false);
          }
          return;
        }

        if (!input.client) return;
        await updateClientApi(input.client.id, parsed);
        if (logoFile) {
          await uploadClientLogoApi(input.client.id, logoFile);
        }
        toast.add({
          title: 'Cliente actualizado',
          description: input.client.displayName,
          type: 'success',
        });
        await queryClient.invalidateQueries({
          queryKey: clientsQueryKeys.all,
        });
        await queryClient.invalidateQueries({
          queryKey: clientsQueryKeys.detail(input.client.id),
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

  function resetForm(nextClient?: ClientDto | null) {
    form.reset(defaultsFromClient(nextClient));
    setLogoFile(null);
  }

  return { form, logoFile, setLogoFile, resetForm, issuers: issuers ?? [] };
}
