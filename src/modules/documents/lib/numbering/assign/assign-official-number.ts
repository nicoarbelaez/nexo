import type { DocumentType } from '@/generated/prisma';
import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import { MissingNumberingSequenceError } from '@/modules/documents/services/document/document-errors';

export type AssignOfficialNumberInput = {
  issuerId: string;
  documentType: DocumentType;
};

export type AssignOfficialNumberResult = {
  prefix: string;
  number: number;
};

/**
 * Locks the issuer's official `numbering_sequence` row for `(issuerId,
 * documentType)` and advances it by one (design §10.2). MUST be called
 * FIRST, before `assignClientCorrelative` — always this lock order, so two
 * transactions issuing for the same issuer can never take these locks in
 * opposite order and deadlock is structurally impossible.
 *
 * Caller MUST already be inside a `withActor()` transaction — `tx` is that
 * transaction's client, never the base `prisma` singleton.
 */
export async function assignOfficialNumber(
  tx: ActorTx,
  input: AssignOfficialNumberInput,
): Promise<AssignOfficialNumberResult> {
  const [seq] = await tx.$queryRaw<
    Array<{ id: string; prefix: string; lastNumber: number }>
  >`
    SELECT id, prefix, "lastNumber"
    FROM "numbering_sequence"
    WHERE "issuerId" = ${input.issuerId}
      AND "documentType" = ${input.documentType}::"DocumentType"
    FOR UPDATE
  `;
  if (!seq) {
    throw new MissingNumberingSequenceError(input.issuerId, input.documentType);
  }

  const number = seq.lastNumber + 1;

  await tx.numberingSequence.update({
    where: { id: seq.id },
    data: { lastNumber: number },
  });

  return { prefix: seq.prefix, number };
}
