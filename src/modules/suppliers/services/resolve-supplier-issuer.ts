import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import { IssuerRepository } from '@/modules/issuers/repositories/issuer/issuer-repository';
import { SupplierValidationError } from '@/modules/suppliers/services/supplier/supplier-errors';

/** 2+ issuers exist and the submission did not pick one (or picked an unknown one). */
export class SupplierIssuerRequiredError extends SupplierValidationError {
  constructor() {
    super('Selecciona un emisor');
    this.name = 'SupplierIssuerRequiredError';
  }
}

/**
 * Resolves the issuer a new supplier belongs to. Mirrors
 * `resolveClientIssuerId` (WU-5): a single-issuer install auto-defaults
 * silently; 2+ issuers require an explicit, valid `issuerId`.
 */
export async function resolveSupplierIssuerId(
  tx: ActorTx,
  issuerId: string | undefined,
): Promise<string> {
  const issuers = await new IssuerRepository(tx).list();
  if (issuers.length === 0) {
    throw new SupplierValidationError('No hay emisores configurados');
  }
  if (issuers.length === 1) {
    return issuers[0]!.id;
  }
  if (!issuerId || !issuers.some((issuer) => issuer.id === issuerId)) {
    throw new SupplierIssuerRequiredError();
  }
  return issuerId;
}
