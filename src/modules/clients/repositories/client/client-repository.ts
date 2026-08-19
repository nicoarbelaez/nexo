import type { Client, Prisma } from '@/generated/prisma';
import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma';
import type { ClientStatusCountRow } from '@/modules/clients/lib/status/client-status-counts';
import { buildClientFieldWhere } from '@/modules/clients/repositories/client/client-field-where';
import { buildClientSearchWhere } from '@/modules/clients/repositories/client/client-search-where';
import { aliveWhere } from '@/shared/crud/owner-scope';
import { isNotDeletedWhere } from '@/shared/crud/soft-delete';
import type {
  SelectFilterOperator,
  TextFilterOperator,
} from '@/shared/table/entity-data-grid/query/filter-operator';

export type ClientListPageFilter = {
  ownerUserId: string;
  status?: Client['status'];
  statusOp?: SelectFilterOperator;
  search?: string;
  searchOp?: TextFilterOperator;
  phone?: string;
  phoneOp?: TextFilterOperator;
  taxId?: string;
  taxIdOp?: TextFilterOperator;
  createdFrom?: string;
  createdTo?: string;
  skip: number;
  take: number;
  orderBy: Prisma.ClientOrderByWithRelationInput;
};

export type ClientStatusCountsFilter = {
  ownerUserId: string;
  search?: string;
  searchOp?: TextFilterOperator;
  phone?: string;
  phoneOp?: TextFilterOperator;
  taxId?: string;
  taxIdOp?: TextFilterOperator;
  createdFrom?: string;
  createdTo?: string;
};

function buildStatusWhere(
  status: Client['status'] | undefined,
  statusOp: SelectFilterOperator | undefined,
): Pick<Prisma.ClientWhereInput, 'status'> | Record<string, never> {
  if (!status) return {};
  return statusOp === 'isNot' ? { status: { not: status } } : { status };
}

export class ClientRepository {
  constructor(private readonly db: ActorTx = prisma) {}

  create(data: Prisma.ClientUncheckedCreateInput): Promise<Client> {
    return this.db.client.create({ data });
  }

  findAliveById(_ownerUserId: string, id: string): Promise<Client | null> {
    return this.db.client.findFirst({
      where: { id, ...aliveWhere() },
    });
  }

  findByIdIncludingDeleted(
    ownerUserId: string,
    id: string,
  ): Promise<Client | null> {
    return this.db.client.findFirst({
      where: { id, ownerUserId },
    });
  }

  listPage(
    filter: ClientListPageFilter,
  ): Promise<{ rows: Client[]; total: number }> {
    const where: Prisma.ClientWhereInput = {
      ...aliveWhere(),
      ...buildStatusWhere(filter.status, filter.statusOp),
      ...buildClientSearchWhere(filter.search, filter.searchOp),
      ...buildClientFieldWhere(filter),
    };

    return prisma
      .$transaction([
        this.db.client.findMany({
          where,
          orderBy: filter.orderBy,
          skip: filter.skip,
          take: filter.take,
        }),
        this.db.client.count({ where }),
      ])
      .then(([rows, total]) => ({ rows, total }));
  }

  /**
   * Counts every status in ONE query, over the same owner + soft-delete +
   * search predicate used by `listPage` but WITHOUT the status filter —
   * otherwise every non-active tab would read 0.
   */
  async countByStatus(
    filter: ClientStatusCountsFilter,
  ): Promise<ClientStatusCountRow[]> {
    const where: Prisma.ClientWhereInput = {
      ...aliveWhere(),
      ...buildClientSearchWhere(filter.search, filter.searchOp),
      ...buildClientFieldWhere(filter),
    };

    const rows = await this.db.client.groupBy({
      by: ['status'],
      where,
      orderBy: { status: 'asc' },
      _count: true,
    });
    return rows;
  }

  update(
    id: string,
    data: Prisma.ClientUncheckedUpdateInput,
  ): Promise<Client> {
    return this.db.client.update({ where: { id }, data });
  }

  softDelete(input: { id: string; at?: Date }): Promise<Client> {
    return this.db.client.update({
      where: { id: input.id },
      data: { deletedAt: input.at ?? new Date() },
    });
  }

  restore(id: string): Promise<Client> {
    return this.db.client.update({
      where: { id },
      data: { deletedAt: null },
    });
  }

  findAliveTaxConflict(input: {
    ownerUserId: string;
    taxIdType: Client['taxIdType'];
    taxIdNumber: string;
    excludeId?: string;
  }): Promise<Client | null> {
    return this.db.client.findFirst({
      where: {
        ownerUserId: input.ownerUserId,
        taxIdType: input.taxIdType,
        taxIdNumber: input.taxIdNumber,
        ...isNotDeletedWhere(),
        ...(input.excludeId ? { NOT: { id: input.excludeId } } : {}),
      },
    });
  }
}
