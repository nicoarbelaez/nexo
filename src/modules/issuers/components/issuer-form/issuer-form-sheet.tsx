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
import { IssuerFormBody } from '@/modules/issuers/components/issuer-form/issuer-form-body';
import { useIssuerFormSheet } from '@/modules/issuers/components/issuer-form/use-issuer-form-sheet';
import type { Issuer } from '@/modules/issuers/lib/issuers-api';

type IssuerFormSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  issuer?: Issuer | null;
};

export function IssuerFormSheet({
  open,
  onOpenChange,
  mode,
  issuer,
}: IssuerFormSheetProps) {
  const { form, resetForm } = useIssuerFormSheet({ mode, issuer, onOpenChange });

  useEffect(() => {
    if (!open) return;
    resetForm(issuer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- open/issuer only
  }, [open, issuer?.id]);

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
              {mode === 'create' ? 'Nuevo emisor' : 'Editar emisor'}
            </SheetTitle>
            <SheetDescription>
              {mode === 'create'
                ? 'Completa los datos legales y de contacto del emisor.'
                : 'Actualiza los datos legales y de contacto del emisor.'}
            </SheetDescription>
          </SheetHeader>

          <SheetBody>
            <ScrollArea className="h-full">
              <div className="px-4 py-5">
                <IssuerFormBody form={form} />
              </div>
            </ScrollArea>
          </SheetBody>

          <SheetFooter>
            <SheetClose
              render={<Button type="button" variant="outline" className="flex-1" />}
            >
              Cancelar
            </SheetClose>
            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting] as const}
            >
              {([canSubmit, isSubmitting]) => (
                <Button type="submit" className="flex-1" disabled={!canSubmit || isSubmitting}>
                  {isSubmitting ? <Spinner data-icon="inline-start" /> : null}
                  {mode === 'create' ? 'Crear emisor' : 'Guardar cambios'}
                </Button>
              )}
            </form.Subscribe>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
