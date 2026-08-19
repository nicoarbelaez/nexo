import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import { IssuerRepository } from '@/modules/issuers/repositories/issuer/issuer-repository';
import { ClientValidationError } from '@/modules/clients/services/client/client-errors';

/** 2+ issuers exist and the submission did not pick one (or picked an unknown one). */
export class ClientIssuerRequiredError extends ClientValidationError {
  constructor() {
    super('Selecciona un emisor');
    this.name = 'ClientIssuerRequiredError';
  }
}

/**
 * Resolves the issuer a new client belongs to. With a single issuer, the
 * selector would offer nothing meaningful, so it auto-defaults silently
 * (design §15, `src/modules/clients/**`: "a single-issuer install should
 * not see a field with one option"). With 2+, the caller MUST pick one.
 */
export async function resolveClientIssuerId(
  tx: ActorTx,
  issuerId: string | undefined,
): Promise<string> {
  const issuers = await new IssuerRepository(tx).list();
  if (issuers.length === 0) {
    throw new ClientValidationError('No hay emisores configurados');
  }
  if (issuers.length === 1) {
    return issuers[0]!.id;
  }
  if (!issuerId || !issuers.some((issuer) => issuer.id === issuerId)) {
    throw new ClientIssuerRequiredError();
  }
  return issuerId;
}
