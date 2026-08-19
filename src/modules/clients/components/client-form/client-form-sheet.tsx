'use client';

import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { ClientFormBody } from '@/modules/clients/components/client-form/client-form-body';
import { useClientFormSheet } from '@/modules/clients/components/client-form/use-client-form-sheet';
import type { ClientDto } from '@/modules/clients/mappers/client-mapper';

type ClientFormSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  client?: ClientDto | null;
  onCreated?: (client: ClientDto) => void;
};

export function ClientFormSheet({
  open,
  onOpenChange,
  mode,
  client,
  onCreated,
}: ClientFormSheetProps) {
  const { form, setLogoFile, resetForm, issuers } = useClientFormSheet({
    mode,
    client,
    onOpenChange,
    onCreated,
  });

  useEffect(() => {
    if (!open) return;
    resetForm(client);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- open/client only
  }, [open, client?.id]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right">
        <form
          className="flex h-full min-h-0 flex-col"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            void form.handleSubmit();
          }}
        >
          <SheetHeader>
            <SheetTitle>
              {mode === 'create' ? 'Nuevo cliente' : 'Editar cliente'}
            </SheetTitle>
            <SheetDescription>
              {mode === 'create'
                ? 'Completa los datos de contacto y facturación.'
                : 'Actualiza los datos de contacto y facturación.'}
            </SheetDescription>
          </SheetHeader>

          <SheetBody>
            <ScrollArea className="h-full">
              <div className="px-4 py-5">
                <ClientFormBody
                  form={form}
                  onLogoChange={setLogoFile}
                  defaultLogoUrl={client?.logoUrl}
                  issuerOptions={
                    mode === 'create' && issuers.length > 1
                      ? issuers.map((issuer) => ({
                          value: issuer.id,
                          label: issuer.legalName,
                        }))
                      : undefined
                  }
                />
              </div>
            </ScrollArea>
          </SheetBody>

          <SheetFooter>
            <SheetClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                />
              }
            >
              Cancelar
            </SheetClose>
            <form.Subscribe
              selector={(state) =>
                [state.canSubmit, state.isSubmitting] as const
              }
            >
              {([canSubmit, isSubmitting]) => (
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={!canSubmit || isSubmitting}
                >
                  {isSubmitting ? <Spinner data-icon="inline-start" /> : null}
                  {mode === 'create' ? 'Crear cliente' : 'Guardar cambios'}
                </Button>
              )}
            </form.Subscribe>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
