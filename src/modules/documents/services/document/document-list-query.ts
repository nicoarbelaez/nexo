import { computeDocumentStatusCounts } from '@/modules/documents/lib/status/document-status/document-status-counts';
import {
  toDocumentListDto,
  type DocumentListDto,
  type DocumentSummaryRow,
} from '@/modules/documents/mappers/document-list/document-list-mapper';
import type { DocumentRepository } from '@/modules/documents/repositories/document/document-repository';
import {
  DOCUMENT_SORT_FIELDS,
  type ListDocumentsQuery,
} from '@/modules/documents/schemas/document/document';
import { buildOrderBy, toPrismaPage } from '@/shared/pagination/pagination-query';
import {
  buildPaginatedResult,
  type PaginatedResult,
} from '@/shared/pagination/pagination-result';

/** Paginated list: pushes the effective-status predicate into the DB where clause. */
export async function listDocumentsPage(
  repository: DocumentRepository,
  ownerUserId: string,
  query: ListDocumentsQuery,
): Promise<PaginatedResult<DocumentListDto>> {
  const { skip, take } = toPrismaPage(query);
  const orderBy = buildOrderBy(query, {
    allowed: DOCUMENT_SORT_FIELDS,
    fallback: 'createdAt',
  });
  const now = new Date();
  const [{ rows, total }, statusCounts] = await Promise.all([
    repository.listPage({
      ownerUserId,
      type: query.type,
      status: query.status,
      statusOp: query.statusOp,
      clientId: query.clientId,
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
      now,
    }),
    repository.countByStatus({
      ownerUserId,
      type: query.type,
      clientId: query.clientId,
      search: query.search,
      searchOp: query.searchOp,
      phone: query.phone,
      phoneOp: query.phoneOp,
      taxId: query.taxId,
      taxIdOp: query.taxIdOp,
      createdFrom: query.createdFrom,
      createdTo: query.createdTo,
      now,
    }),
  ]);
  const counts = computeDocumentStatusCounts(
    statusCounts.groupBy,
    statusCounts.sentButPast,
  );
  return buildPaginatedResult(
    rows.map((row: DocumentSummaryRow) => toDocumentListDto(row, now)),
    total,
    query,
    { counts },
  );
}
