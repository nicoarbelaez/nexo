import type { DocumentStatus } from '@/generated/prisma';

export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  draft: 'Borrador',
  issued: 'Emitida',
  sent: 'Enviada',
  accepted: 'Aceptada',
  rejected: 'Rechazada',
  expired: 'Vencida',
  voided: 'Anulada',
};

export const DOCUMENT_STATUS_OPTIONS = (
  Object.entries(DOCUMENT_STATUS_LABELS) as [DocumentStatus, string][]
).map(([value, label]) => ({ value, label }));
