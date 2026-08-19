import type { Document, DocumentStatus } from '@/generated/prisma';
import { applyExpiry } from '@/modules/documents/lib/status/apply-expiry';
import { moneyToWire } from '@/shared/money/money-serialization';

export type DocumentSummaryRow = Document & {
  client?: { displayName: string } | null;
};

export type DocumentListDto = {
  id: string;
  type: Document['type'];
  number: number | null;
  version: number;
  clientId: string;
  clientDisplayName: string | null;
  status: DocumentStatus;
  effectiveStatus: DocumentStatus;
  title: string;
  issueDate: string;
  validUntil: string | null;
  currencyCode: string;
  total: string;
  createdAt: string;
  updatedAt: string;
};

export function toDocumentListDto(
  row: DocumentSummaryRow,
  now = new Date(),
): DocumentListDto {
  const effectiveStatus = applyExpiry({
    status: row.status,
    validUntil: row.validUntil,
    now,
  });

  return {
    id: row.id,
    type: row.type,
    number: row.number,
    version: row.version,
    clientId: row.clientId,
    clientDisplayName: row.client?.displayName ?? null,
    status: row.status,
    effectiveStatus,
    title: row.title,
    issueDate: row.issueDate ? row.issueDate.toISOString() : '',
    validUntil: row.validUntil ? row.validUntil.toISOString() : null,
    currencyCode: row.currencyCode,
    total: moneyToWire(row.total),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
