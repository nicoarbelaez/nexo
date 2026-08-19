import type { Prisma, Supplier } from '@/generated/prisma';
import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma';
import { buildSupplierFieldWhere } from '@/modules/suppliers/repositories/supplier/supplier-field-where';
import { buildSupplierSearchWhere } from '@/modules/suppliers/repositories/supplier/supplier-search-where';
import { aliveWhere } from '@/shared/crud/owner-scope';
import { isNotDeletedWhere } from '@/shared/crud/soft-delete';
import type {
  TextFilterOperator,
} from '@/shared/table/entity-data-grid/query/filter-operator';

export type SupplierListPageFilter = {
  ownerUserId: string;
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
  orderBy: Prisma.SupplierOrderByWithRelationInput;
};

export class SupplierRepository {
  constructor(private readonly db: ActorTx = prisma) {}

  create(data: Prisma.SupplierUncheckedCreateInput): Promise<Supplier> {
    return this.db.supplier.create({ data });
  }

  findAliveById(_ownerUserId: string, id: string): Promise<Supplier | null> {
    return this.db.supplier.findFirst({
      where: { id, ...aliveWhere() },
    });
  }

  findByIdIncludingDeleted(
    ownerUserId: string,
    id: string,
  ): Promise<Supplier | null> {
    return this.db.supplier.findFirst({
      where: { id, ownerUserId },
    });
  }

  listPage(
    filter: SupplierListPageFilter,
  ): Promise<{ rows: Supplier[]; total: number }> {
    const where: Prisma.SupplierWhereInput = {
      ...aliveWhere(),
      ...buildSupplierSearchWhere(filter.search, filter.searchOp),
      ...buildSupplierFieldWhere(filter),
    };

    return prisma
      .$transaction([
        this.db.supplier.findMany({
          where,
          orderBy: filter.orderBy,
          skip: filter.skip,
          take: filter.take,
        }),
        this.db.supplier.count({ where }),
      ])
      .then(([rows, total]) => ({ rows, total }));
  }

  update(
    id: string,
    data: Prisma.SupplierUncheckedUpdateInput,
  ): Promise<Supplier> {
    return this.db.supplier.update({ where: { id }, data });
  }

  softDelete(input: { id: string; at?: Date }): Promise<Supplier> {
    return this.db.supplier.update({
      where: { id: input.id },
      data: { deletedAt: input.at ?? new Date() },
    });
  }

  restore(id: string): Promise<Supplier> {
    return this.db.supplier.update({
      where: { id },
      data: { deletedAt: null },
    });
  }

  findAliveTaxConflict(input: {
    issuerId: string;
    taxIdType: Supplier['taxIdType'];
    taxIdNumber: string;
    excludeId?: string;
  }): Promise<Supplier | null> {
    return this.db.supplier.findFirst({
      where: {
        issuerId: input.issuerId,
        taxIdType: input.taxIdType,
        taxIdNumber: input.taxIdNumber,
        ...isNotDeletedWhere(),
        ...(input.excludeId ? { NOT: { id: input.excludeId } } : {}),
      },
    });
  }
}
