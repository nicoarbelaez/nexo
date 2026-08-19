import type { DocumentType, Issuer, Prisma } from '@/generated/prisma';
import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import { prisma } from '@/lib/prisma';

/** Every document type gets its own numbering sequence, created alongside the issuer. */
const NUMBERING_SEQUENCE_DOCUMENT_TYPES: DocumentType[] = [
  'quote',
  'invoice',
  'collection',
];

export class IssuerRepository {
  constructor(private readonly db: ActorTx = prisma) {}

  create(data: Prisma.IssuerUncheckedCreateInput): Promise<Issuer> {
    return this.db.issuer.create({ data });
  }

  /**
   * Creates the three `NumberingSequence` rows (quote/invoice/collection)
   * an issuer needs before its first issuance. Caller MUST run this in the
   * same transaction as `create()` — a missing sequence fails the first
   * `SELECT ... FOR UPDATE` lock attempt at issuance time (design §5).
   */
  createNumberingSequences(issuerId: string): Promise<Prisma.BatchPayload> {
    return this.db.numberingSequence.createMany({
      data: NUMBERING_SEQUENCE_DOCUMENT_TYPES.map((documentType) => ({
        issuerId,
        documentType,
      })),
    });
  }

  findById(id: string): Promise<Issuer | null> {
    return this.db.issuer.findUnique({ where: { id } });
  }

  list(): Promise<Issuer[]> {
    return this.db.issuer.findMany({ orderBy: { createdAt: 'asc' } });
  }

  update(id: string, data: Prisma.IssuerUncheckedUpdateInput): Promise<Issuer> {
    return this.db.issuer.update({ where: { id }, data });
  }

  findTaxConflict(input: {
    taxIdType: Issuer['taxIdType'];
    taxIdNumber: string;
    excludeId?: string;
  }): Promise<Issuer | null> {
    return this.db.issuer.findFirst({
      where: {
        taxIdType: input.taxIdType,
        taxIdNumber: input.taxIdNumber,
        ...(input.excludeId ? { NOT: { id: input.excludeId } } : {}),
      },
    });
  }
}
