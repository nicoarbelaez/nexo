import type {
  DocumentItemDto,
  DocumentPaymentPlanDto,
  DocumentSectionDto,
} from '@/modules/documents/mappers/document-mapper';
import type {
  DocumentItemInput,
  DocumentItemLeafInput,
  DocumentItemParentInput,
} from '@/modules/documents/schemas/document/document-item';
import type { DocumentSectionInput } from '@/modules/documents/schemas/document/document-section';
import type { PaymentPlanInput } from '@/modules/documents/schemas/payment-plan';
import { moneyFromWire } from '@/shared/money/money-serialization';

/**
 * DTO money fields arrive as wire strings (design §9.4); the "input" shape
 * these functions rebuild feeds back into `computeLineTotal`/create/update
 * flows, which still take plain `number` (form-facing, task 6.5's scope
 * boundary). `moneyFromWire(...).toNumber()` is the ONE conversion point
 * (task 6.11) — safe because the value is already a stored, rounded
 * `numeric(18,4)` amount well under `MAX_CURRENCY_MAJOR_AMOUNT`.
 */
function dtoToLeaf(item: DocumentItemDto): DocumentItemLeafInput {
  return {
    name: item.name,
    description: item.description ?? undefined,
    quantity: item.quantity,
    unit: item.unit ?? undefined,
    unitPrice: moneyFromWire(item.unitPrice).toNumber(),
    discountRate: item.discountRate,
    taxRate: item.taxRate,
    withholdingRate: item.withholdingRate,
    icon: item.icon ?? undefined,
  };
}

/**
 * Rebuild nested DocumentItemInput tree from a flat DTO list ordered by position.
 * Depth: group → parent → leaf (max 3).
 */
export function itemsFromDto(items: DocumentItemDto[]): DocumentItemInput[] {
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

  return roots.map((root) => {
    const midLevel = (childrenByParent.get(root.id) ?? [])
      .slice()
      .sort((a, b) => a.position - b.position);

    if (midLevel.length === 0) {
      return dtoToLeaf(root);
    }

    const children: DocumentItemParentInput[] = midLevel.map((mid) => {
      const leaves = (childrenByParent.get(mid.id) ?? [])
        .slice()
        .sort((a, b) => a.position - b.position);
      if (leaves.length === 0) {
        return dtoToLeaf(mid);
      }
      return {
        ...dtoToLeaf(mid),
        children: leaves.map(dtoToLeaf),
      };
    });

    return {
      ...dtoToLeaf(root),
      children,
    };
  });
}

export function sectionsFromDto(
  sections: DocumentSectionDto[],
): DocumentSectionInput[] {
  return sections.map((section) => ({
    kind: section.kind,
    title: section.title,
    items: section.items.map((item) => ({
      icon: item.icon ?? undefined,
      text: item.text,
    })),
  }));
}

export function paymentPlanFromDto(
  plan: DocumentPaymentPlanDto,
): PaymentPlanInput {
  return {
    columns: plan.columns.map((column) => ({
      key: column.key,
      header: column.header,
      basis: column.basis,
    })),
    rows: plan.rows.map((row) => ({
      concept: row.concept,
      total: moneyFromWire(row.total).toNumber(),
      cells: Object.fromEntries(
        row.cells.map((cell) => [
          cell.columnKey,
          { percent: cell.percent, amount: moneyFromWire(cell.amount).toNumber() },
        ]),
      ),
    })),
  };
}
