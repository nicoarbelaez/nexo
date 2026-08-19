import type { Payment, PaymentAllocation } from '@/generated/prisma';
import { addMoney, toMoney } from '@/shared/money/money-decimal';
import { moneyToWire } from '@/shared/money/money-serialization';

export type PaymentAllocationDto = {
  id: string;
  paymentId: string;
  documentId: string;
  amount: string;
  createdAt: string;
};

export type PaymentDto = {
  id: string;
  issuerId: string;
  ownerUserId: string;
  direction: Payment['direction'];
  clientId: string | null;
  supplierId: string | null;
  paidAt: string;
  amount: string;
  currencyCode: string;
  method: Payment['method'];
  reference: string | null;
  notes: string | null;
  allocatedAmount: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  allocations?: PaymentAllocationDto[];
};

export function toPaymentAllocationDto(
  allocation: PaymentAllocation,
): PaymentAllocationDto {
  return {
    id: allocation.id,
    paymentId: allocation.paymentId,
    documentId: allocation.documentId,
    amount: moneyToWire(allocation.amount),
    createdAt: allocation.createdAt.toISOString(),
  };
}

export function toPaymentDto(
  payment: Payment & { allocations?: PaymentAllocation[] },
): PaymentDto {
  const allocations = payment.allocations?.map(toPaymentAllocationDto);
  const allocatedTotal = addMoney(
    ...(payment.allocations ?? []).map((a) => toMoney(a.amount)),
  );

  return {
    id: payment.id,
    issuerId: payment.issuerId,
    ownerUserId: payment.ownerUserId,
    direction: payment.direction,
    clientId: payment.clientId,
    supplierId: payment.supplierId,
    paidAt: payment.paidAt.toISOString().slice(0, 10),
    amount: moneyToWire(payment.amount),
    currencyCode: payment.currencyCode,
    method: payment.method,
    reference: payment.reference,
    notes: payment.notes,
    allocatedAmount: moneyToWire(allocatedTotal),
    createdAt: payment.createdAt.toISOString(),
    updatedAt: payment.updatedAt.toISOString(),
    deletedAt: payment.deletedAt?.toISOString() ?? null,
    allocations,
  };
}
