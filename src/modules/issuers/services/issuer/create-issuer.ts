import type { Issuer } from '@/generated/prisma';
import { withActor } from '@/lib/prisma/actor/with-actor';
import { IssuerRepository } from '@/modules/issuers/repositories/issuer/issuer-repository';
import type { CreateIssuerInput } from '@/modules/issuers/schemas/issuer/issuer-schema';
import { IssuerConflictError } from '@/modules/issuers/services/issuer/issuer-errors';

/**
 * Creates an `Issuer` and its three `NumberingSequence` rows
 * (quote/invoice/collection) in ONE transaction — an issuer with a missing
 * sequence would fail its first issuance (design §5).
 */
export async function createIssuer(input: CreateIssuerInput): Promise<Issuer> {
  return withActor(async (tx) => {
    const repo = new IssuerRepository(tx);

    const conflict = await repo.findTaxConflict({
      taxIdType: input.taxIdType,
      taxIdNumber: input.taxIdNumber,
    });
    if (conflict) {
      throw new IssuerConflictError(
        `Ya existe un emisor con ${input.taxIdType.toUpperCase()} ${input.taxIdNumber}`,
      );
    }

    const issuer = await repo.create(input);
    await repo.createNumberingSequences(issuer.id);
    return issuer;
  });
}
