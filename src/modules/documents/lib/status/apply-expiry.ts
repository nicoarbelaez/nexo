import type { DocumentStatus } from '@/generated/prisma';

export function applyExpiry(input: {
  status: DocumentStatus;
  validUntil: Date | string | null | undefined;
  now?: Date;
}): DocumentStatus {
  if (input.status !== 'sent' || !input.validUntil) {
    return input.status;
  }

  const validUntil =
    input.validUntil instanceof Date
      ? input.validUntil
      : new Date(input.validUntil);
  const now = input.now ?? new Date();

  return validUntil.getTime() < now.getTime() ? 'expired' : input.status;
}
