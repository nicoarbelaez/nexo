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
import { SupplierFormBody } from '@/modules/suppliers/components/supplier-form/supplier-form-body';
import { useSupplierFormSheet } from '@/modules/suppliers/components/supplier-form/use-supplier-form-sheet';
import type { SupplierDto } from '@/modules/suppliers/mappers/supplier-mapper';

type SupplierFormSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  supplier?: SupplierDto | null;
  onCreated?: (supplier: SupplierDto) => void;
};

export function SupplierFormSheet({
  open,
  onOpenChange,
  mode,
  supplier,
  onCreated,
}: SupplierFormSheetProps) {
  const { form, resetForm, issuers } = useSupplierFormSheet({
    mode,
    supplier,
    onOpenChange,
    onCreated,
  });

  useEffect(() => {
    if (!open) return;
    resetForm(supplier);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- open/supplier only
  }, [open, supplier?.id]);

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
              {mode === 'create' ? 'Nuevo proveedor' : 'Editar proveedor'}
            </SheetTitle>
            <SheetDescription>
              {mode === 'create'
                ? 'Completa los datos de contacto y bancarios.'
                : 'Actualiza los datos de contacto y bancarios.'}
            </SheetDescription>
          </SheetHeader>

          <SheetBody>
            <ScrollArea className="h-full">
              <div className="px-4 py-5">
                <SupplierFormBody
                  form={form}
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
                  {mode === 'create' ? 'Crear proveedor' : 'Guardar cambios'}
                </Button>
              )}
            </form.Subscribe>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
