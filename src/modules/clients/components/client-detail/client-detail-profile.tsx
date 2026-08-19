'use client';

import { FileTextIcon, MailIcon, MapPinIcon, PhoneIcon } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/reui/badge';
import { Button } from '@/components/ui/button';
import {
  clientInitials,
  clientStatusBadgeVariant,
  clientStatusLabel,
} from '@/modules/clients/lib/client-ui-helpers';
import type { ClientDto } from '@/modules/clients/mappers/client-mapper';
import { formatPhoneDisplay } from '@/shared/forms/e164-phone';

type ClientDetailProfileProps = {
  client: ClientDto;
  onEdit: () => void;
  onDelete: () => void;
  deleting?: boolean;
};

export function ClientDetailProfile({
  client,
  onEdit,
  onDelete,
  deleting,
}: ClientDetailProfileProps) {
  return (
    <section className="space-y-4">
      <div className="border-border bg-card overflow-hidden rounded-xl border">
        <div className="from-primary/25 via-primary/10 to-muted h-28 bg-linear-to-br" />
        <div className="relative space-y-4 px-4 pt-0 pb-4 sm:px-6">
          <Avatar className="border-card -mt-10 size-20 border-4">
            {client.logoUrl ? <AvatarImage src={client.logoUrl} alt="" /> : null}
            <AvatarFallback className="bg-primary/15 text-primary text-lg">
              {clientInitials(client.displayName)}
            </AvatarFallback>
          </Avatar>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold">{client.displayName}</h2>
              <Badge variant={clientStatusBadgeVariant(client.status)}>
                {clientStatusLabel(client.status)}
              </Badge>
            </div>
            <p className="text-muted-foreground font-mono text-sm tabular-nums">
              {client.taxIdType.toUpperCase()}: {client.taxIdDisplay}
            </p>
          </div>

          <div className="text-muted-foreground space-y-2 text-sm">
            {client.email ? (
              <p className="flex items-center gap-2">
                <MailIcon className="size-4 shrink-0" aria-hidden />
                <span>{client.email}</span>
              </p>
            ) : null}
            {client.phone ? (
              <p className="flex items-center gap-2">
                <PhoneIcon className="size-4 shrink-0" aria-hidden />
                <span>{formatPhoneDisplay(client.phone)}</span>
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

          {client.notes ? (
            <div className="space-y-1">
              <h3 className="text-foreground text-sm font-semibold">Notas</h3>
              <div className="border-border/60 bg-muted/30 max-h-32 overflow-y-auto rounded-lg border px-3 py-2">
                <p className="text-muted-foreground text-sm whitespace-pre-wrap">{client.notes}</p>
              </div>
            </div>
          ) : null}

          {(client.addressLine || client.city) && (
            <div className="space-y-1">
              <h3 className="text-foreground flex items-center gap-2 text-sm font-semibold">
                <MapPinIcon className="size-4" aria-hidden />
                Dirección
              </h3>
              <p className="text-muted-foreground text-sm">
                {[client.addressLine, client.city, client.region, client.country]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </div>
          )}

          <p className="text-muted-foreground flex items-center gap-2 text-xs">
            <FileTextIcon className="size-3.5" aria-hidden />
            Creado {new Date(client.createdAt).toLocaleDateString('es-CO')}
          </p>
        </div>
      </div>
    </section>
  );
}
