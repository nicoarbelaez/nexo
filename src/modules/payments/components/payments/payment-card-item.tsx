'use client';

import { Badge } from '@/components/reui/badge';
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item';
import type { PaymentDto } from '@/modules/payments/mappers/payment-mapper';
import { formatMoneyFromWire } from '@/shared/money/format-money';
import { formatListDate } from '@/shared/table/entity-data-grid/query/format-list-date';

type PaymentCardItemProps = {
  payment: PaymentDto;
};

export function PaymentCardItem({ payment }: PaymentCardItemProps) {
  return (
    <Item variant="outline" className="h-full min-h-20 bg-card">
      <ItemContent>
        <ItemTitle className="text-base">
          {formatMoneyFromWire(payment.amount, payment.currencyCode)}
        </ItemTitle>
        <ItemDescription className="text-xs">
          {formatListDate(payment.paidAt)} · Asignado{' '}
          {formatMoneyFromWire(payment.allocatedAmount, payment.currencyCode)}
        </ItemDescription>
      </ItemContent>
      <ItemActions className="gap-2">
        <Badge variant={payment.direction === 'inbound' ? 'default' : 'secondary'}>
          {payment.direction === 'inbound' ? 'Entrante' : 'Saliente'}
        </Badge>
      </ItemActions>
    </Item>
  );
}
