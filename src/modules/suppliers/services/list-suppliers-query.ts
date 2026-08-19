import {
  toSupplierDto,
  type SupplierDto,
} from '@/modules/suppliers/mappers/supplier-mapper';
import type { SupplierRepository } from '@/modules/suppliers/repositories/supplier/supplier-repository';
import {
  SUPPLIER_SORT_FIELDS,
  type ListSuppliersQuery,
} from '@/modules/suppliers/schemas/supplier';
import { buildOrderBy, toPrismaPage } from '@/shared/pagination/pagination-query';
import {
  buildPaginatedResult,
  type PaginatedResult,
} from '@/shared/pagination/pagination-result';

export async function listSuppliersPage(
  repository: SupplierRepository,
  ownerUserId: string,
  query: ListSuppliersQuery,
): Promise<PaginatedResult<SupplierDto>> {
  const { skip, take } = toPrismaPage(query);
  const orderBy = buildOrderBy(query, {
    allowed: SUPPLIER_SORT_FIELDS,
    fallback: 'createdAt',
  });
  const { rows, total } = await repository.listPage({
    ownerUserId,
    search: query.search,
    searchOp: query.searchOp,
    phone: query.phone,
    phoneOp: query.phoneOp,
    taxId: query.taxId,
    taxIdOp: query.taxIdOp,
    createdFrom: query.createdFrom,
    createdTo: query.createdTo,
    skip,
    take,
    orderBy,
  });
  return buildPaginatedResult(rows.map(toSupplierDto), total, query);
}
