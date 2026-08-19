import type { Document } from '@/generated/prisma';
import { withActor, type ActorTx } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma';
import {
  DocumentReadRepository,
  type DocumentListPageFilter,
  type DocumentStatusCountsFilter,
  type DocumentStatusCountsResult,
} from '@/modules/documents/repositories/document/document-read-repository';
import {
  DocumentWriteRepository,
  type DocumentCreateData,
  type DocumentUpdateReplaceData,
} from '@/modules/documents/repositories/document/document-write-repository';
import type { DocumentSummaryRow } from '@/modules/documents/mappers/document-list/document-list-mapper';
import type { DocumentWithRelations } from '@/modules/documents/mappers/document-mapper';
import type { Prisma } from '@/generated/prisma';

export type {
  DocumentListPageFilter,
  DocumentStatusCountsFilter,
  DocumentStatusCountsResult,
} from '@/modules/documents/repositories/document/document-read-repository';
export type {
  DocumentCreateData,
  DocumentUpdateReplaceData,
} from '@/modules/documents/repositories/document/document-write-repository';

/**
 * Composition root (task 6.1). Reads run directly against the base `prisma`
 * client (reads are not actor-gated). Every write opens its OWN
 * `withActor()` transaction and constructs a fresh `DocumentWriteRepository`
 * bound to it — there is no long-lived write repository instance, because
 * the actor-stamped transaction must be opened per call, at the point the
 * caller's actor context is live.
 */
export class DocumentRepository {
  private readonly read: DocumentReadRepository;

  constructor() {
    this.read = new DocumentReadRepository(prisma);
  }

  findAliveById(
    ownerUserId: string,
    id: string,
  ): Promise<DocumentWithRelations | null> {
    return this.read.findAliveById(ownerUserId, id);
  }

  findByIdIncludingDeleted(
    ownerUserId: string,
    id: string,
  ): Promise<DocumentWithRelations | null> {
    return this.read.findByIdIncludingDeleted(ownerUserId, id);
  }

  listPage(
    filter: DocumentListPageFilter,
  ): Promise<{ rows: DocumentSummaryRow[]; total: number }> {
    return this.read.listPage(filter);
  }

  countByStatus(
    filter: DocumentStatusCountsFilter,
  ): Promise<DocumentStatusCountsResult> {
    return this.read.countByStatus(filter);
  }

  /**
   * `afterCreate`, when given, runs INSIDE the same `withActor()` transaction
   * right after the document core row (+ children) is written — the hook
   * per-type extension tables (task 6.12: `quote`, and any future
   * `invoice`/`collection_account` write) use to stay atomic with the
   * `document` row they extend. Never a second, separate transaction.
   */
  createWithChildren(
    data: DocumentCreateData,
    afterCreate?: (tx: ActorTx, documentId: string) => Promise<void>,
  ): Promise<DocumentWithRelations> {
    return withActor(async (tx) => {
      const created = await new DocumentWriteRepository(tx).createWithChildren(data);
      if (afterCreate) await afterCreate(tx, created.id);
      return created;
    });
  }

  updateDraftReplaceChildren(
    id: string,
    data: DocumentUpdateReplaceData,
  ): Promise<DocumentWithRelations> {
    return withActor((tx) =>
      new DocumentWriteRepository(tx).updateDraftReplaceChildren(id, data),
    );
  }

  update(
    id: string,
    data: Prisma.DocumentUncheckedUpdateInput,
  ): Promise<DocumentWithRelations> {
    return withActor((tx) => new DocumentWriteRepository(tx).update(id, data));
  }

  softDelete(input: { id: string; at?: Date }): Promise<Document> {
    return withActor((tx) => new DocumentWriteRepository(tx).softDelete(input));
  }

  restore(id: string): Promise<Document> {
    return withActor((tx) => new DocumentWriteRepository(tx).restore(id));
  }

  /**
   * Opens ONE `withActor()` transaction and hands the caller the write
   * repository plus the raw `tx` — for flows that must combine a document
   * write with a domain-event write atomically (e.g.
   * `DocumentService.transitionStatus`).
   */
  runInTransaction<T>(
    fn: (repo: DocumentWriteRepository, tx: ActorTx) => Promise<T>,
  ): Promise<T> {
    return withActor((tx) => fn(new DocumentWriteRepository(tx), tx));
  }
}
