import type { Payment, Prisma } from '@/generated/prisma';
import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma';
import { aliveWhere } from '@/shared/crud/owner-scope';

export type PaymentListPageFilter = {
  ownerUserId: string;
  direction?: Payment['direction'];
  clientId?: string;
  supplierId?: string;
  createdFrom?: string;
  createdTo?: string;
  skip: number;
  take: number;
  orderBy: Prisma.PaymentOrderByWithRelationInput;
};

type PaymentWithAllocations = Prisma.PaymentGetPayload<{
  include: { allocations: true };
}>;

export class PaymentRepository {
  constructor(private readonly db: ActorTx = prisma) {}

  create(data: Prisma.PaymentUncheckedCreateInput): Promise<Payment> {
    return this.db.payment.create({ data });
  }

  findAliveById(
    _ownerUserId: string,
    id: string,
  ): Promise<PaymentWithAllocations | null> {
    return this.db.payment.findFirst({
      where: { id, ...aliveWhere() },
      include: { allocations: true },
    });
  }

  listPage(
    filter: PaymentListPageFilter,
  ): Promise<{ rows: PaymentWithAllocations[]; total: number }> {
    const where: Prisma.PaymentWhereInput = {
      ...aliveWhere(),
      ...(filter.direction ? { direction: filter.direction } : {}),
      ...(filter.clientId ? { clientId: filter.clientId } : {}),
      ...(filter.supplierId ? { supplierId: filter.supplierId } : {}),
      ...(filter.createdFrom || filter.createdTo
        ? {
            paidAt: {
              ...(filter.createdFrom ? { gte: new Date(filter.createdFrom) } : {}),
              ...(filter.createdTo ? { lte: new Date(filter.createdTo) } : {}),
            },
          }
        : {}),
    };

    return prisma
      .$transaction([
        this.db.payment.findMany({
          where,
          orderBy: filter.orderBy,
          skip: filter.skip,
          take: filter.take,
          include: { allocations: true },
        }),
        this.db.payment.count({ where }),
      ])
      .then(([rows, total]) => ({ rows, total }));
  }
}
