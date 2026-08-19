import { withActor } from '@/lib/prisma/actor/with-actor';
import {
  toPaymentAllocationDto,
  type PaymentAllocationDto,
} from '@/modules/payments/mappers/payment-mapper';
import {
  DocumentOverAllocatedError,
  PaymentDocumentNotFoundError,
  PaymentNotFoundError,
  PaymentOverAllocatedError,
} from '@/modules/payments/services/payment/payment-errors';
import { addMoney, toMoney } from '@/shared/money/money-decimal';
import { moneyFromWire } from '@/shared/money/money-serialization';

export type AllocatePaymentInput = {
  paymentId: string;
  documentId: string;
  /** Wire-string money (design §9.4) — never a raw number at this boundary. */
  amount: string;
};

/**
 * The primary, app-level over-allocation guard (design D11). Locks the
 * `payment` and `document` rows `FOR UPDATE` inside the actor-extended
 * transaction BEFORE reading/summing existing allocations, so two
 * concurrent allocation attempts against the same payment or document
 * serialize on the row lock instead of both reading a stale sum and both
 * succeeding. The deferred `payment_allocation_guard_fn()` constraint
 * trigger built in WU-2 is the last-line DB backstop — this function exists
 * so a caller gets a clean 422 well before that trigger would ever fire at
 * commit.
 */
export async function allocatePayment(
  input: AllocatePaymentInput,
): Promise<PaymentAllocationDto> {
  const amount = moneyFromWire(input.amount);

  return withActor(async (tx) => {
    const [payment] = await tx.$queryRaw<Array<{ id: string; amount: unknown }>>`
      SELECT id, amount FROM payment WHERE id = ${input.paymentId} FOR UPDATE
    `;
    if (!payment) throw new PaymentNotFoundError();

    const [document] = await tx.$queryRaw<Array<{ id: string; total: unknown }>>`
      SELECT id, total FROM document WHERE id = ${input.documentId} FOR UPDATE
    `;
    if (!document) throw new PaymentDocumentNotFoundError();

    const [paymentAgg, documentAgg] = await Promise.all([
      tx.paymentAllocation.aggregate({
        where: { paymentId: input.paymentId },
        _sum: { amount: true },
      }),
      tx.paymentAllocation.aggregate({
        where: { documentId: input.documentId },
        _sum: { amount: true },
      }),
    ]);

    const paymentAllocated = toMoney(paymentAgg._sum.amount ?? 0);
    const documentAllocated = toMoney(documentAgg._sum.amount ?? 0);
    const paymentCap = toMoney(String(payment.amount));
    const documentCap = toMoney(String(document.total));

    if (addMoney(paymentAllocated, amount).greaterThan(paymentCap)) {
      throw new PaymentOverAllocatedError();
    }
    if (addMoney(documentAllocated, amount).greaterThan(documentCap)) {
      throw new DocumentOverAllocatedError();
    }

    const created = await tx.paymentAllocation.create({
      data: {
        paymentId: input.paymentId,
        documentId: input.documentId,
        amount: amount.toFixed(4),
      },
    });

    return toPaymentAllocationDto(created);
  });
}
