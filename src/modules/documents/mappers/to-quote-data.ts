import { formatTaxIdDisplay } from '@/modules/clients/lib/tax-id/normalize-tax-id';
import type {
  DocumentDto,
  DocumentItemDto,
} from '@/modules/documents/mappers/document-mapper';
import type {
  BillingInfo,
  BillingItem,
  BillingSubItem,
  QuoteData,
} from '@/modules/pdf/types/quote';
import { moneyFromWire } from '@/shared/money/money-serialization';

/**
 * DTO money fields are wire strings (design §9.4); this PDF-facing stub
 * still emits raw `number` (the full PDF money boundary — templates
 * receiving pre-formatted strings — is design's scope for WU-7, not this
 * batch). `moneyFromWire(...).toNumber()` is the sanctioned unwrap point.
 */
function num(wire: string): number {
  return moneyFromWire(wire).toNumber();
}

/** Formats an ISO timestamp as dd-MM-yyyy using UTC calendar date. */
function toQuoteDate(iso: string | null | undefined): string | undefined {
  if (!iso) return undefined;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return undefined;
  return `${match[3]}-${match[2]}-${match[1]}`;
}

function todayQuoteDate(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${d}-${m}-${y}`;
}

function leafSubItem(item: DocumentItemDto): BillingSubItem {
  return {
    concept: item.name,
    cant: Math.max(1, Math.round(item.quantity)),
    unitPrice: num(item.unitPrice),
    total: num(item.lineTotal),
  };
}

function mapParentItem(
  item: DocumentItemDto,
  childrenByParent: Map<string, DocumentItemDto[]>,
): BillingItem {
  const children = childrenByParent.get(item.id) ?? [];
  if (children.length === 0) {
    return {
      concept: item.name,
      cant: Math.max(1, Math.round(item.quantity)),
      unitPrice: num(item.unitPrice),
    };
  }
  return {
    concept: item.name,
    subItems: children.map(leafSubItem),
  };
}

/**
 * Build one BillingInfo per root group (card). Flat legacy items become a
 * single untitled table under "Inversión del proyecto".
 */
export function buildBillingGroups(items: DocumentItemDto[]): BillingInfo[] {
  if (items.length === 0) return [];

  const childrenByParent = new Map<string, DocumentItemDto[]>();
  for (const item of items) {
    if (!item.parentItemId) continue;
    const list = childrenByParent.get(item.parentItemId) ?? [];
    list.push(item);
    childrenByParent.set(item.parentItemId, list);
  }

  const roots = items
    .filter((item) => !item.parentItemId)
    .slice()
    .sort((a, b) => a.position - b.position);

  const looksGrouped = roots.some(
    (root) =>
      Boolean(root.icon) || (childrenByParent.get(root.id)?.length ?? 0) > 0,
  );

  if (!looksGrouped) {
    return [
      {
        title: 'Inversión del proyecto',
        items: roots.map((item) => mapParentItem(item, childrenByParent)),
      },
    ];
  }

  return roots.map((root) => {
    const mid = (childrenByParent.get(root.id) ?? [])
      .slice()
      .sort((a, b) => a.position - b.position);
    return {
      title: root.name,
      items: mid.map((item) => mapParentItem(item, childrenByParent)),
    };
  });
}

/**
 * Stub mapper DocumentDto → partial QuoteData for future PDF rendering.
 * Maps core fields only; issuer and some optional blocks stay omitted.
 */
export function toQuoteData(doc: DocumentDto): Partial<QuoteData> {
  const snapshot = doc.clientSnapshot;
  const iconList = doc.sections.find((section) => section.kind === 'icon_list');
  const featureSections = doc.sections.filter(
    (section) => section.kind === 'feature_group',
  );

  const billingGroups = buildBillingGroups(doc.items);

  return {
    quote: {
      number: doc.number ?? 0,
      date: toQuoteDate(doc.issueDate) ?? todayQuoteDate(),
      validUntil: toQuoteDate(doc.validUntil) ?? todayQuoteDate(),
      city: doc.city ?? '',
      concept: doc.concept ?? doc.title,
    },
    client: snapshot
      ? {
          company: snapshot.legalName ?? snapshot.displayName,
          name: snapshot.displayName,
          taxId: formatTaxIdDisplay(snapshot.taxIdNumber, snapshot.taxIdDv),
          contact: snapshot.primaryContactName ?? snapshot.displayName,
          address: snapshot.addressLine ?? undefined,
          email: snapshot.email ?? undefined,
        }
      : undefined,
    billingGroups,
    /** First group kept for callers that still read a single billingInfo. */
    billingInfo: billingGroups[0],
    serviceWarranty: iconList
      ? {
          title: iconList.title,
          items: iconList.items.map((item) => ({
            icon: item.icon ?? 'circle',
            text: item.text,
          })),
        }
      : undefined,
    features: featureSections.map((section) => ({
      title: section.title,
      icon: section.items[0]?.icon ?? 'layout',
      items: section.items.map((item) => item.text),
    })),
    paymentProjection:
      doc.paymentPlan.rows.length > 0
        ? {
            title: 'Plan de pagos',
            columns: [
              ...doc.paymentPlan.columns.map((column) => ({
                key: column.key,
                header: column.header,
              })),
              { key: 'total', header: 'Total' },
            ],
            rows: doc.paymentPlan.rows.map((row) => {
              const values = Object.fromEntries(
                doc.paymentPlan.columns.map((column) => [
                  column.key,
                  num(
                    row.cells.find((cell) => cell.columnKey === column.key)
                      ?.amount ?? '0',
                  ),
                ]),
              );
              return {
                concept: row.concept,
                values: {
                  ...values,
                  total: num(row.total),
                },
              };
            }),
          }
        : undefined,
    discount: num(doc.discountTotal) > 0 ? num(doc.discountTotal) : undefined,
  };
}
