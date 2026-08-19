import { randomUUID } from 'node:crypto';

import type { DocumentType } from '@/generated/prisma';
import type { ActorTx } from '@/lib/prisma/actor/with-actor';

export type AssignClientCorrelativeInput = {
  issuerId: string;
  clientId: string;
  documentType: DocumentType;
};

/**
 * Locks the per-client `client_numbering_sequence` row for `(issuerId,
 * clientId, documentType)` and advances it by one. MUST be called AFTER
 * `assignOfficialNumber` — same lock order on every call site, so deadlock
 * between the two sequences is structurally impossible (design §10.2).
 *
 * The row may not exist yet, so `FOR UPDATE` alone is unsafe: it locks
 * nothing and two concurrent callers both insert. `ON CONFLICT DO NOTHING`
 * then `SELECT ... FOR UPDATE` closes that window.
 */
export async function assignClientCorrelative(
  tx: ActorTx,
  input: AssignClientCorrelativeInput,
): Promise<number> {
  await tx.$executeRaw`
    INSERT INTO "client_numbering_sequence"
      (id, "issuerId", "clientId", "documentType", "lastNumber", "createdAt", "updatedAt")
    VALUES
      (${randomUUID()}, ${input.issuerId}, ${input.clientId}, ${input.documentType}::"DocumentType", 0, now(), now())
    ON CONFLICT ("issuerId", "clientId", "documentType") DO NOTHING
  `;

  const [row] = await tx.$queryRaw<Array<{ id: string; lastNumber: number }>>`
    SELECT id, "lastNumber"
    FROM "client_numbering_sequence"
    WHERE "issuerId" = ${input.issuerId}
      AND "clientId" = ${input.clientId}
      AND "documentType" = ${input.documentType}::"DocumentType"
    FOR UPDATE
  `;
  if (!row) {
    throw new Error(
      `client_numbering_sequence row missing after ensure-insert for issuer ${input.issuerId}, client ${input.clientId}, type ${input.documentType}`,
    );
  }

  const nextNumber = row.lastNumber + 1;
  await tx.clientNumberingSequence.update({
    where: { id: row.id },
    data: { lastNumber: nextNumber },
  });

  return nextNumber;
}
