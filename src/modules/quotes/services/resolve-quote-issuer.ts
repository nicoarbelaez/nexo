import { IssuerRepository } from '@/modules/issuers/repositories/issuer/issuer-repository';
import { DocumentValidationError } from '@/modules/documents/services/document/document-errors';

/**
 * Resolves the issuer a new quote belongs to, mirroring the rule
 * `resolveClientIssuerId` established for clients (WU-5): a single-issuer
 * install auto-defaults silently — a selector with one option is not a real
 * choice — while 2+ issuers require the caller to pick one explicitly. Runs
 * as a plain read BEFORE the document-write transaction, same as
 * `DocumentService.create`'s own `requireClient` check.
 */
export async function resolveQuoteIssuerId(
  issuerId: string | undefined,
): Promise<string> {
  const issuers = await new IssuerRepository().list();
  if (issuers.length === 0) {
    throw new DocumentValidationError('No hay emisores configurados');
  }
  if (issuers.length === 1) {
    return issuers[0]!.id;
  }
  if (!issuerId || !issuers.some((issuer) => issuer.id === issuerId)) {
    throw new DocumentValidationError('Selecciona un emisor');
  }
  return issuerId;
}
