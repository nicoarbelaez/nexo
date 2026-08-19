import { withActor } from '@/lib/prisma/actor/with-actor';
import {
  toPaymentDto,
  type PaymentDto,
} from '@/modules/payments/mappers/payment-mapper';
import { PaymentRepository } from '@/modules/payments/repositories/payment/payment-repository';
import { allocatePayment } from '@/modules/payments/services/payment/allocate-payment';
import type {
  CreatePaymentAllocationInput,
  CreatePaymentInput,
  ListPaymentsQuery,
} from '@/modules/payments/schemas/payment';
import { listPaymentsPage } from '@/modules/payments/services/list-payments-query';
import { resolvePaymentIssuerId } from '@/modules/payments/services/resolve-payment-issuer';
import type { PaginatedResult } from '@/shared/pagination/pagination-result';

export {
  DocumentOverAllocatedError,
  PaymentDocumentNotFoundError,
  PaymentNotFoundError,
  PaymentOverAllocatedError,
  PaymentValidationError,
} from '@/modules/payments/services/payment/payment-errors';
export { PaymentIssuerRequiredError } from '@/modules/payments/services/resolve-payment-issuer';

import { PaymentNotFoundError } from '@/modules/payments/services/payment/payment-errors';

export class PaymentService {
  constructor(private readonly repository: PaymentRepository) {}

  async create(
    ownerUserId: string,
    input: CreatePaymentInput,
  ): Promise<PaymentDto> {
    const { issuerId, ...rest } = input;

    const created = await withActor(async (tx) => {
      const resolvedIssuerId = await resolvePaymentIssuerId(tx, issuerId);
      return new PaymentRepository(tx).create({
        ...rest,
        clientId: rest.clientId ?? null,
        supplierId: rest.supplierId ?? null,
        ownerUserId,
        issuerId: resolvedIssuerId,
        paidAt: new Date(rest.paidAt),
        amount: rest.amount,
      });
    });

    return toPaymentDto(created);
  }

  listPage(
    ownerUserId: string,
    query: ListPaymentsQuery,
  ): Promise<PaginatedResult<PaymentDto>> {
    return listPaymentsPage(this.repository, ownerUserId, query);
  }

  async get(ownerUserId: string, id: string): Promise<PaymentDto> {
    const payment = await this.requireAlive(ownerUserId, id);
    return toPaymentDto(payment);
  }

  async allocate(
    ownerUserId: string,
    paymentId: string,
    input: CreatePaymentAllocationInput,
  ): Promise<PaymentDto> {
    await this.requireAlive(ownerUserId, paymentId);
    await allocatePayment({
      paymentId,
      documentId: input.documentId,
      amount: input.amount,
    });
    const updated = await this.requireAlive(ownerUserId, paymentId);
    return toPaymentDto(updated);
  }

  private async requireAlive(ownerUserId: string, id: string) {
    const payment = await this.repository.findAliveById(ownerUserId, id);
    if (!payment) {
      throw new PaymentNotFoundError();
    }
    return payment;
  }
}
