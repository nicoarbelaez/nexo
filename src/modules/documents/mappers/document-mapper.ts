import type {
  Document,
  DocumentItem,
  DocumentPaymentCell,
  DocumentPaymentColumn,
  DocumentPaymentRow,
  DocumentSection,
  DocumentSectionItem,
  DocumentStatus,
} from '@/generated/prisma';

import { applyExpiry } from '@/modules/documents/lib/status/apply-expiry';
import { decimalToNumber } from '@/modules/documents/mappers/decimal';
import type { ClientSnapshot } from '@/modules/documents/mappers/client-snapshot';
import {
  toDocumentPaymentPlanDto,
  type DocumentPaymentPlanCellDto,
  type DocumentPaymentPlanColumnDto,
  type DocumentPaymentPlanDto,
  type DocumentPaymentPlanRowDto,
} from '@/modules/documents/mappers/payment-plan-mapper';
import { moneyToWire } from '@/shared/money/money-serialization';

export type {
  DocumentPaymentPlanCellDto,
  DocumentPaymentPlanColumnDto,
  DocumentPaymentPlanDto,
  DocumentPaymentPlanRowDto,
};

/**
 * `unitPrice`/`taxAmount`/`lineSubtotal`/`lineTotal` are money — wire
 * strings (design §9.4: a `Decimal` never crosses `NextResponse.json`).
 * `quantity`/`discountRate`/`taxRate`/`withholdingRate` are quantity/rate
 * Decimals, not currency amounts — kept as `number` via `decimalToNumber`.
 */
export type DocumentItemDto = {
  id: string;
  position: number;
  name: string;
  description: string | null;
  quantity: number;
  unit: string | null;
  unitPrice: string;
  discountRate: number | null;
  taxRate: number;
  taxAmount: string;
  lineSubtotal: string;
  lineTotal: string;
  withholdingRate: number | null;
  icon: string | null;
  parentItemId: string | null;
};

export type DocumentSectionItemDto = {
  id: string;
  position: number;
  icon: string | null;
  text: string;
};

export type DocumentSectionDto = {
  id: string;
  position: number;
  kind: DocumentSection['kind'];
  title: string;
  items: DocumentSectionItemDto[];
};

export type DocumentDto = {
  id: string;
  issuerId: string;
  ownerUserId: string;
  type: Document['type'];
  prefix: string | null;
  number: number | null;
  clientSequenceNumber: number | null;
  version: number;
  parentDocumentId: string | null;
  clientId: string;
  clientSnapshot: ClientSnapshot | null;
  status: DocumentStatus;
  effectiveStatus: DocumentStatus;
  title: string;
  concept: string | null;
  city: string | null;
  issueDate: string;
  validUntil: string | null;
  currencyCode: string;
  subtotal: string;
  discountTotal: string;
  taxTotal: string;
  withholdingTotal: string;
  total: string;
  items: DocumentItemDto[];
  sections: DocumentSectionDto[];
  paymentPlan: DocumentPaymentPlanDto;
  issuedAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type DocumentWithRelations = Document & {
  items?: DocumentItem[];
  sections?: (DocumentSection & { items?: DocumentSectionItem[] })[];
  paymentColumns?: DocumentPaymentColumn[];
  paymentRows?: (DocumentPaymentRow & {
    cells?: (DocumentPaymentCell & { column?: DocumentPaymentColumn })[];
  })[];
};

function toIso(value: Date | null | undefined): string | null {
  if (!value) return null;
  return value.toISOString();
}

export function toDocumentDto(
  row: DocumentWithRelations,
  now = new Date(),
): DocumentDto {
  const status = row.status;
  const effectiveStatus = applyExpiry({
    status,
    validUntil: row.validUntil,
    now,
  });

  const snapshot =
    row.clientSnapshot && typeof row.clientSnapshot === 'object'
      ? (row.clientSnapshot as ClientSnapshot)
      : null;

  return {
    id: row.id,
    issuerId: row.issuerId,
    ownerUserId: row.ownerUserId,
    type: row.type,
    prefix: row.prefix,
    number: row.number,
    clientSequenceNumber: row.clientSequenceNumber,
    version: row.version,
    parentDocumentId: row.parentDocumentId,
    clientId: row.clientId,
    clientSnapshot: snapshot,
    status,
    effectiveStatus,
    title: row.title,
    concept: row.concept,
    city: row.city,
    issueDate: row.issueDate ? row.issueDate.toISOString() : '',
    validUntil: toIso(row.validUntil),
    currencyCode: row.currencyCode,
    subtotal: moneyToWire(row.subtotal),
    discountTotal: moneyToWire(row.discountTotal),
    taxTotal: moneyToWire(row.taxTotal),
    withholdingTotal: moneyToWire(row.withholdingTotal),
    total: moneyToWire(row.total),
    items: (row.items ?? [])
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((item) => ({
        id: item.id,
        position: item.position,
        name: item.name,
        description: item.description,
        quantity: decimalToNumber(item.quantity),
        unit: item.unit,
        unitPrice: moneyToWire(item.unitPrice),
        discountRate:
          item.discountRate == null ? null : decimalToNumber(item.discountRate),
        taxRate: decimalToNumber(item.taxRate),
        taxAmount: moneyToWire(item.taxAmount),
        lineSubtotal: moneyToWire(item.lineSubtotal),
        lineTotal: moneyToWire(item.lineTotal),
        withholdingRate:
          item.withholdingRate == null
            ? null
            : decimalToNumber(item.withholdingRate),
        icon: item.icon ?? null,
        parentItemId: item.parentItemId ?? null,
      })),
    sections: (row.sections ?? [])
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((section) => ({
        id: section.id,
        position: section.position,
        kind: section.kind,
        title: section.title,
        items: (section.items ?? [])
          .slice()
          .sort((a, b) => a.position - b.position)
          .map((item) => ({
            id: item.id,
            position: item.position,
            icon: item.icon,
            text: item.text,
          })),
      })),
    paymentPlan: toDocumentPaymentPlanDto(row),
    issuedAt: toIso(row.issuedAt),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    deletedAt: toIso(row.deletedAt),
  };
}
