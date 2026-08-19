import type { Prisma } from '@/generated/prisma';
import type { DocumentItemInput } from '@/modules/documents/schemas/document/document-item';
import type { DocumentSectionInput } from '@/modules/documents/schemas/document/document-section';
import type { PaymentPlanInput } from '@/modules/documents/schemas/payment-plan';
import {
  computeDocumentTotals,
  type DocumentTotals,
} from '@/modules/documents/lib/totals/compute/compute-document-totals';
import {
  computeLineTotal,
  type LineTotalResult,
} from '@/modules/documents/lib/totals/compute/compute-line-total';

/** Flat create row with parentIndex into this same array (null = root). */
export type DocumentItemCreateRow = {
  parentIndex: number | null;
  position: number;
  name: string;
  description: string | null;
  quantity: number;
  unit: string | null;
  unitPrice: number;
  discountRate: number | null;
  taxRate: number;
  taxAmount: number;
  lineSubtotal: number;
  lineTotal: number;
  withholdingRate: number | null;
  icon: string | null;
};

export type NestedDocumentChildren = {
  itemRows: DocumentItemCreateRow[];
  sections: {
    create: Prisma.DocumentSectionCreateWithoutDocumentInput[];
  };
};

export type BuildNestedDocumentDataInput = {
  items: DocumentItemInput[];
  sections?: DocumentSectionInput[];
  paymentPlan?: PaymentPlanInput;
};

export type BuildNestedDocumentDataResult = {
  lineTotals: LineTotalResult[];
  totals: DocumentTotals;
  /** sum(lineTotal) — kept for callers that still read it */
  percentBase: number;
  children: NestedDocumentChildren;
};

/** Deepest leaves only — group/parent aggregators must not inflate totals. */
export function collectLeafItems(
  items: DocumentItemInput[],
): DocumentItemInput[] {
  const leaves: DocumentItemInput[] = [];
  for (const item of items) {
    if (item.children && item.children.length > 0) {
      leaves.push(...collectLeafItems(item.children));
    } else {
      leaves.push(item);
    }
  }
  return leaves;
}

function pushItemTree(
  item: DocumentItemInput,
  parentIndex: number | null,
  rows: DocumentItemCreateRow[],
  positionCounter: { value: number },
): void {
  const hasChildren = Boolean(item.children && item.children.length > 0);
  const computed = hasChildren
    ? {
        lineSubtotal: 0,
        taxAmount: 0,
        withholdingAmount: 0,
        lineTotal: 0,
      }
    : computeLineTotal({
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        discountRate: item.discountRate,
        taxRate: item.taxRate,
        withholdingRate: item.withholdingRate,
      });

  const index = rows.length;
  rows.push({
    parentIndex,
    position: positionCounter.value,
    name: item.name,
    description: item.description ?? null,
    quantity: item.quantity,
    unit: item.unit ?? null,
    unitPrice: item.unitPrice,
    discountRate: item.discountRate ?? null,
    taxRate: item.taxRate,
    taxAmount: computed.taxAmount,
    lineSubtotal: computed.lineSubtotal,
    lineTotal: computed.lineTotal,
    withholdingRate: item.withholdingRate ?? null,
    icon: item.icon ?? null,
  });
  positionCounter.value += 1;

  if (item.children) {
    for (const child of item.children) {
      pushItemTree(child, index, rows, positionCounter);
    }
  }
}

export function flattenItemTree(
  items: DocumentItemInput[],
): DocumentItemCreateRow[] {
  const rows: DocumentItemCreateRow[] = [];
  const positionCounter = { value: 0 };
  for (const item of items) {
    pushItemTree(item, null, rows, positionCounter);
  }
  return rows;
}

export function buildNestedDocumentData(
  input: BuildNestedDocumentDataInput,
): BuildNestedDocumentDataResult {
  const leaves = collectLeafItems(input.items);
  const lineTotals = leaves.map((item) =>
    computeLineTotal({
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      discountRate: item.discountRate,
      taxRate: item.taxRate,
      withholdingRate: item.withholdingRate,
    }),
  );

  const totals = computeDocumentTotals({ lines: lineTotals });

  const linesGross = lineTotals.reduce((sum, line) => sum + line.lineTotal, 0);
  const percentBase = Math.max(0, linesGross);

  const itemRows = flattenItemTree(input.items);

  const sectionsCreate = (input.sections ?? []).map((section, index) => ({
    position: index,
    kind: section.kind,
    title: section.title,
    items: {
      create: section.items.map((item, itemIndex) => ({
        position: itemIndex,
        icon: item.icon ?? null,
        text: item.text,
      })),
    },
  }));

  return {
    lineTotals,
    totals,
    percentBase,
    children: {
      itemRows,
      sections: { create: sectionsCreate },
    },
  };
}
