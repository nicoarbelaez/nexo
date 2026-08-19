'use client';

import Link from 'next/link';
import { ChevronRightIcon } from 'lucide-react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item';
import { clientInitials } from '@/modules/clients/lib/client-ui-helpers';
import type { SupplierDto } from '@/modules/suppliers/mappers/supplier-mapper';

type SupplierCardItemProps = {
  supplier: SupplierDto;
};

export function SupplierCardItem({ supplier }: SupplierCardItemProps) {
  return (
    <Item
      variant="outline"
      className="h-full min-h-20 bg-card hover:bg-muted/40"
      render={<Link href={`/suppliers/${supplier.id}`} />}
    >
      <ItemMedia variant="default">
        <Avatar className="size-11">
          <AvatarFallback className="bg-primary/15 text-primary">
            {clientInitials(supplier.displayName)}
          </AvatarFallback>
        </Avatar>
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="text-base">{supplier.displayName}</ItemTitle>
        <ItemDescription className="font-mono text-xs tabular-nums">
          {supplier.taxIdDisplay}
          {supplier.email ? ` · ${supplier.email}` : null}
        </ItemDescription>
      </ItemContent>
      <ItemActions className="gap-2">
        <ChevronRightIcon
          className="size-4 text-muted-foreground"
          aria-hidden
        />
      </ItemActions>
    </Item>
  );
}
