import type { Document, DocumentStatus, DocumentType, Prisma } from '@/generated/prisma';
import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma';
import type { DocumentStatusCountRow } from '@/modules/documents/lib/status/document-status/document-status-counts';
import { buildDocumentStatusWhere } from '@/modules/documents/lib/status/effective-status-where';
import type { DocumentSummaryRow } from '@/modules/documents/mappers/document-list/document-list-mapper';
import type { DocumentWithRelations } from '@/modules/documents/mappers/document-mapper';
import { assertDocumentDelegate } from '@/modules/documents/repositories/assert-document-delegate';
import { buildDocumentFieldWhere } from '@/modules/documents/repositories/document/document-field-where';
import { buildDocumentSearchWhere } from '@/modules/documents/repositories/document/document-search-where';
import { aliveWhere } from '@/shared/crud/owner-scope';
import type {
  SelectFilterOperator,
  TextFilterOperator,
} from '@/shared/table/entity-data-grid/query/filter-operator';

export type DocumentListPageFilter = {
  ownerUserId: string;
  type?: DocumentType;
  status?: DocumentStatus;
  statusOp?: SelectFilterOperator;
  clientId?: string;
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
  orderBy: Prisma.DocumentOrderByWithRelationInput;
  now?: Date;
};

export type DocumentStatusCountsFilter = {
  ownerUserId: string;
  type?: DocumentType;
  clientId?: string;
  search?: string;
  searchOp?: TextFilterOperator;
  phone?: string;
  phoneOp?: TextFilterOperator;
  taxId?: string;
  taxIdOp?: TextFilterOperator;
  createdFrom?: string;
  createdTo?: string;
  now?: Date;
};

export type DocumentStatusCountsResult = {
  groupBy: DocumentStatusCountRow[];
  sentButPast: number;
};

export const documentDetailInclude = {
  items: { orderBy: { position: 'asc' as const } },
  sections: {
    orderBy: { position: 'asc' as const },
    include: { items: { orderBy: { position: 'asc' as const } } },
  },
  paymentColumns: { orderBy: { position: 'asc' as const } },
  paymentRows: {
    orderBy: { position: 'asc' as const },
    include: {
      cells: { include: { column: true }, orderBy: { column: { key: 'asc' as const } } },
    },
  },
} satisfies Prisma.DocumentInclude;

/**
 * List rows only ever render the client's name, so they must not drag every
 * item, section and payment row along for the ride — the detail query does that.
 */
const listSummaryInclude = {
  client: { select: { displayName: true } },
} satisfies Prisma.DocumentInclude;

export class DocumentReadRepository {
  constructor(private readonly db: ActorTx = prisma) {
    assertDocumentDelegate(this.db);
  }

  findAliveById(
    _ownerUserId: string,
    id: string,
  ): Promise<DocumentWithRelations | null> {
    return this.db.document.findFirst({
      where: { id, ...aliveWhere() },
      include: documentDetailInclude,
    });
  }

  findByIdIncludingDeleted(
    ownerUserId: string,
    id: string,
  ): Promise<DocumentWithRelations | null> {
    return this.db.document.findFirst({
      where: { id, ownerUserId },
      include: documentDetailInclude,
    });
  }

  findById(id: string): Promise<Document | null> {
    return this.db.document.findUnique({ where: { id } });
  }

  listPage(
    filter: DocumentListPageFilter,
  ): Promise<{ rows: DocumentSummaryRow[]; total: number }> {
    const now = filter.now ?? new Date();
    const where: Prisma.DocumentWhereInput = {
      ...aliveWhere(),
      ...(filter.type ? { type: filter.type } : {}),
      ...(filter.clientId ? { clientId: filter.clientId } : {}),
      ...buildDocumentStatusWhere(filter.status, now, filter.statusOp),
      ...buildDocumentSearchWhere(filter.search, filter.searchOp),
      ...buildDocumentFieldWhere(filter),
    };

    return prisma
      .$transaction([
        this.db.document.findMany({
          where,
          include: listSummaryInclude,
          orderBy: filter.orderBy,
          skip: filter.skip,
          take: filter.take,
        }),
        this.db.document.count({ where }),
      ])
      .then(([rows, total]) => ({ rows, total }));
  }

  /**
   * Counts every stored status in ONE `groupBy` query, over the same
   * owner + soft-delete + type + clientId + search predicate as `listPage`
   * but WITHOUT the status filter — plus ONE extra `count()` for documents
   * whose stored status is `sent` but `validUntil` is already past, so the
   * caller can reallocate them into the effective `expired` tab
   * (see `document-status-counts.ts`).
   */
  async countByStatus(
    filter: DocumentStatusCountsFilter,
  ): Promise<DocumentStatusCountsResult> {
    const now = filter.now ?? new Date();
    const where: Prisma.DocumentWhereInput = {
      ...aliveWhere(),
      ...(filter.type ? { type: filter.type } : {}),
      ...(filter.clientId ? { clientId: filter.clientId } : {}),
      ...buildDocumentSearchWhere(filter.search, filter.searchOp),
      ...buildDocumentFieldWhere(filter),
    };

    const groupBy = await this.db.document.groupBy({
      by: ['status'],
      where,
      orderBy: { status: 'asc' },
      _count: true,
    });
    const sentButPast = await this.db.document.count({
      where: { ...where, status: 'sent', validUntil: { lt: now } },
    });
    return { groupBy, sentButPast };
  }
}
