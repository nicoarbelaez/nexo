import { computeClientStatusCounts } from '@/modules/clients/lib/status/client-status-counts';
import {
  toClientDto,
  type ClientDto,
} from '@/modules/clients/mappers/client-mapper';
import type { ClientRepository } from '@/modules/clients/repositories/client/client-repository';
import {
  CLIENT_SORT_FIELDS,
  type ListClientsQuery,
} from '@/modules/clients/schemas/client';
import { buildOrderBy, toPrismaPage } from '@/shared/pagination/pagination-query';
import {
  buildPaginatedResult,
  type PaginatedResult,
} from '@/shared/pagination/pagination-result';

export async function listClientsPage(
  repository: ClientRepository,
  ownerUserId: string,
  query: ListClientsQuery,
): Promise<PaginatedResult<ClientDto>> {
  const { skip, take } = toPrismaPage(query);
  const orderBy = buildOrderBy(query, {
    allowed: CLIENT_SORT_FIELDS,
    fallback: 'createdAt',
  });
  const [{ rows, total }, statusCountRows] = await Promise.all([
    repository.listPage({
      ownerUserId,
      status: query.status,
      statusOp: query.statusOp,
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
    }),
    repository.countByStatus({
      ownerUserId,
      search: query.search,
      searchOp: query.searchOp,
      phone: query.phone,
      phoneOp: query.phoneOp,
      taxId: query.taxId,
      taxIdOp: query.taxIdOp,
      createdFrom: query.createdFrom,
      createdTo: query.createdTo,
    }),
  ]);
  const counts = computeClientStatusCounts(statusCountRows);
  return buildPaginatedResult(rows.map(toClientDto), total, query, {
    counts,
  });
}
