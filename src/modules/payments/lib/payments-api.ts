import type { PaymentDto } from '@/modules/payments/mappers/payment-mapper';
import type {
  CreatePaymentAllocationInput,
  CreatePaymentInput,
  ListPaymentsQuery,
} from '@/modules/payments/schemas/payment';
import { buildListSearchParams } from '@/shared/api/build-list-search-params';
import { parseJson } from '@/shared/api/parse-json';
import type { PaginatedResult } from '@/shared/pagination/pagination-result';

export const paymentsQueryKeys = {
  all: ['payments'] as const,
  list: (query: Partial<ListPaymentsQuery> = {}) =>
    ['payments', 'list', query] as const,
  detail: (id: string) => ['payments', 'detail', id] as const,
};

export async function fetchPayments(
  query: Partial<ListPaymentsQuery> = {},
): Promise<PaginatedResult<PaymentDto>> {
  const params = buildListSearchParams(query);
  const qs = params.toString();
  const response = await fetch(`/api/payments${qs ? `?${qs}` : ''}`);
  return parseJson<PaginatedResult<PaymentDto>>(response);
}

export async function fetchPayment(id: string): Promise<PaymentDto> {
  const response = await fetch(`/api/payments/${id}`);
  const data = await parseJson<{ payment: PaymentDto }>(response);
  return data.payment;
}

export async function createPaymentApi(
  input: CreatePaymentInput,
): Promise<PaymentDto> {
  const response = await fetch('/api/payments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ payment: PaymentDto }>(response);
  return data.payment;
}

export async function createPaymentAllocationApi(
  paymentId: string,
  input: CreatePaymentAllocationInput,
): Promise<PaymentDto> {
  const response = await fetch(`/api/payments/${paymentId}/allocations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ payment: PaymentDto }>(response);
  return data.payment;
}
