'use client';

import Link from 'next/link';
import { ChevronRightIcon } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/reui/badge';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item';
import {
  clientInitials,
  clientStatusBadgeVariant,
  clientStatusLabel,
} from '@/modules/clients/lib/client-ui-helpers';
import type { ClientDto } from '@/modules/clients/mappers/client-mapper';

type ClientCardItemProps = {
  client: ClientDto;
};

export function ClientCardItem({ client }: ClientCardItemProps) {
  return (
    <Item
      variant="outline"
      className="h-full min-h-20 bg-card hover:bg-muted/40"
      render={<Link href={`/clients/${client.id}`} />}
    >
      <ItemMedia variant="default">
        <Avatar className="size-11">
          {client.logoUrl ? (
            <AvatarImage src={client.logoUrl} alt="" />
          ) : null}
          <AvatarFallback className="bg-primary/15 text-primary">
            {clientInitials(client.displayName)}
          </AvatarFallback>
        </Avatar>
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="text-base">{client.displayName}</ItemTitle>
        <ItemDescription className="font-mono text-xs tabular-nums">
          {client.taxIdDisplay}
          {client.email ? ` · ${client.email}` : null}
        </ItemDescription>
      </ItemContent>
      <ItemActions className="gap-2">
        <Badge variant={clientStatusBadgeVariant(client.status)}>
          {clientStatusLabel(client.status)}
        </Badge>
        <ChevronRightIcon
          className="size-4 text-muted-foreground"
          aria-hidden
        />
      </ItemActions>
    </Item>
  );
}
