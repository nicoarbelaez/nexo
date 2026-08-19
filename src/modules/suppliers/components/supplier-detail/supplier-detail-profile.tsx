'use client';

import { FileTextIcon, LandmarkIcon, MailIcon, MapPinIcon, PhoneIcon } from 'lucide-react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { clientInitials } from '@/modules/clients/lib/client-ui-helpers';
import type { SupplierDto } from '@/modules/suppliers/mappers/supplier-mapper';
import { formatPhoneDisplay } from '@/shared/forms/e164-phone';

type SupplierDetailProfileProps = {
  supplier: SupplierDto;
  onEdit: () => void;
  onDelete: () => void;
  deleting?: boolean;
};

export function SupplierDetailProfile({
  supplier,
  onEdit,
  onDelete,
  deleting,
}: SupplierDetailProfileProps) {
  const bank = [supplier.bankName, supplier.bankAccountType, supplier.bankAccountNumber]
    .filter(Boolean)
    .join(' · ');

  return (
    <section className="space-y-4">
      <div className="border-border bg-card overflow-hidden rounded-xl border">
        <div className="from-primary/25 via-primary/10 to-muted h-28 bg-linear-to-br" />
        <div className="relative space-y-4 px-4 pt-0 pb-4 sm:px-6">
          <Avatar className="border-card -mt-10 size-20 border-4">
            <AvatarFallback className="bg-primary/15 text-primary text-lg">
              {clientInitials(supplier.displayName)}
            </AvatarFallback>
          </Avatar>

          <div className="space-y-1">
            <h2 className="text-xl font-bold">{supplier.displayName}</h2>
            <p className="text-muted-foreground font-mono text-sm tabular-nums">
              {supplier.taxIdType.toUpperCase()}: {supplier.taxIdDisplay}
            </p>
          </div>

          <div className="text-muted-foreground space-y-2 text-sm">
            {supplier.email ? (
              <p className="flex items-center gap-2">
                <MailIcon className="size-4 shrink-0" aria-hidden />
                <span>{supplier.email}</span>
              </p>
            ) : null}
            {supplier.phone ? (
              <p className="flex items-center gap-2">
                <PhoneIcon className="size-4 shrink-0" aria-hidden />
                <span>{formatPhoneDisplay(supplier.phone)}</span>
              </p>
            ) : null}
            {bank ? (
              <p className="flex items-center gap-2">
                <LandmarkIcon className="size-4 shrink-0" aria-hidden />
                <span>{bank}</span>
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={onEdit}>
              Editar
            </Button>
            <Button
              type="button"
              variant="outline"
              className="text-destructive"
              onClick={onDelete}
              disabled={deleting}
            >
              Eliminar
            </Button>
          </div>

          {supplier.notes ? (
            <div className="space-y-1">
              <h3 className="text-foreground text-sm font-semibold">Notas</h3>
              <div className="border-border/60 bg-muted/30 max-h-32 overflow-y-auto rounded-lg border px-3 py-2">
                <p className="text-muted-foreground text-sm whitespace-pre-wrap">
                  {supplier.notes}
                </p>
              </div>
            </div>
          ) : null}

          {(supplier.addressLine || supplier.city) && (
            <div className="space-y-1">
              <h3 className="text-foreground flex items-center gap-2 text-sm font-semibold">
                <MapPinIcon className="size-4" aria-hidden />
                Dirección
              </h3>
              <p className="text-muted-foreground text-sm">
                {[supplier.addressLine, supplier.city, supplier.region, supplier.country]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </div>
          )}

          <p className="text-muted-foreground flex items-center gap-2 text-xs">
            <FileTextIcon className="size-3.5" aria-hidden />
            Creado {new Date(supplier.createdAt).toLocaleDateString('es-CO')}
          </p>
        </div>
      </div>
    </section>
  );
}
