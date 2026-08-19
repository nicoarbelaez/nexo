import {
  toPaymentDto,
  type PaymentDto,
} from '@/modules/payments/mappers/payment-mapper';
import type { PaymentRepository } from '@/modules/payments/repositories/payment/payment-repository';
import {
  PAYMENT_SORT_FIELDS,
  type ListPaymentsQuery,
} from '@/modules/payments/schemas/payment';
import { buildOrderBy, toPrismaPage } from '@/shared/pagination/pagination-query';
import {
  buildPaginatedResult,
  type PaginatedResult,
} from '@/shared/pagination/pagination-result';

export async function listPaymentsPage(
  repository: PaymentRepository,
  ownerUserId: string,
  query: ListPaymentsQuery,
): Promise<PaginatedResult<PaymentDto>> {
  const { skip, take } = toPrismaPage(query);
  const orderBy = buildOrderBy(query, {
    allowed: PAYMENT_SORT_FIELDS,
    fallback: 'paidAt',
  });
  const { rows, total } = await repository.listPage({
    ownerUserId,
    direction: query.direction,
    clientId: query.clientId,
    supplierId: query.supplierId,
    createdFrom: query.createdFrom,
    createdTo: query.createdTo,
    skip,
    take,
    orderBy,
  });
  return buildPaginatedResult(rows.map(toPaymentDto), total, query);
}
