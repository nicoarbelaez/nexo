import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import { IssuerRepository } from '@/modules/issuers/repositories/issuer/issuer-repository';
import { PaymentValidationError } from '@/modules/payments/services/payment/payment-errors';

/** 2+ issuers exist and the submission did not pick one (or picked an unknown one). */
export class PaymentIssuerRequiredError extends PaymentValidationError {
  constructor() {
    super('Selecciona un emisor');
    this.name = 'PaymentIssuerRequiredError';
  }
}

/**
 * Resolves the issuer a new payment belongs to. Mirrors
 * `resolveClientIssuerId`/`resolveSupplierIssuerId`: a single-issuer install
 * auto-defaults silently; 2+ issuers require an explicit, valid `issuerId`.
 */
export async function resolvePaymentIssuerId(
  tx: ActorTx,
  issuerId: string | undefined,
): Promise<string> {
  const issuers = await new IssuerRepository(tx).list();
  if (issuers.length === 0) {
    throw new PaymentValidationError('No hay emisores configurados');
  }
  if (issuers.length === 1) {
    return issuers[0]!.id;
  }
  if (!issuerId || !issuers.some((issuer) => issuer.id === issuerId)) {
    throw new PaymentIssuerRequiredError();
  }
  return issuerId;
}
