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
import { PaymentFormBody } from '@/modules/payments/components/payment-form/payment-form-body';
import { usePaymentFormSheet } from '@/modules/payments/components/payment-form/use-payment-form-sheet';

type PaymentFormSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function PaymentFormSheet({ open, onOpenChange }: PaymentFormSheetProps) {
  const { form, resetForm, issuers, clients, suppliers } = usePaymentFormSheet({
    onOpenChange,
  });

  useEffect(() => {
    if (!open) return;
    resetForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- open only
  }, [open]);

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
            <SheetTitle>Nuevo pago</SheetTitle>
            <SheetDescription>
              Registra un pago entrante o saliente. Puedes asignarlo a
              documentos después de guardarlo.
            </SheetDescription>
          </SheetHeader>

          <SheetBody>
            <ScrollArea className="h-full">
              <div className="px-4 py-5">
                <PaymentFormBody
                  form={form}
                  issuerOptions={issuers.map((issuer) => ({
                    value: issuer.id,
                    label: issuer.legalName,
                  }))}
                  clientOptions={clients.map((client) => ({
                    value: client.id,
                    label: client.displayName,
                  }))}
                  supplierOptions={suppliers.map((supplier) => ({
                    value: supplier.id,
                    label: supplier.displayName,
                  }))}
                />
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
                  Registrar pago
                </Button>
              )}
            </form.Subscribe>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
