'use client';

import { PaymentCardItem } from '@/modules/payments/components/payments/payment-card-item';
import type { PaymentDto } from '@/modules/payments/mappers/payment-mapper';

type PaymentsGridProps = {
  payments: PaymentDto[];
};

export function PaymentsGrid({ payments }: PaymentsGridProps) {
  return (
    <ul className="grid list-none grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
      {payments.map((payment) => (
        <li key={payment.id}>
          <PaymentCardItem payment={payment} />
        </li>
      ))}
    </ul>
  );
}
