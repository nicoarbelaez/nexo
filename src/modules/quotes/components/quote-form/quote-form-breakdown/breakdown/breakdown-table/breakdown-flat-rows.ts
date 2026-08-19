import type {
  BreakdownLeafForm,
  BreakdownParentForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/item-keys';
import { parentRowTotal } from '@/modules/quotes/components/quote-form/quote-form-breakdown/tables-sync/breakdown/breakdown-totals';

export type BreakdownFlatRow = {
  key: string;
  depth: 0 | 1;
  parentKey?: string;
  name: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  discountRate: number | null;
  hasChildren: boolean;
  total: number;
};

export function toBreakdownFlatRows(
  rows: BreakdownParentForm[],
): BreakdownFlatRow[] {
  const flat: BreakdownFlatRow[] = [];
  for (const parent of rows) {
    const hasChildren = parent.children.length > 0;
    flat.push({
      key: parent.key,
      depth: 0,
      name: parent.name,
      quantity: parent.quantity,
      unitPrice: parent.unitPrice,
      taxRate: parent.taxRate,
      discountRate: parent.discountRate,
      hasChildren,
      total: parentRowTotal(parent),
    });
    for (const child of parent.children) {
      flat.push({
        key: child.key,
        depth: 1,
        parentKey: parent.key,
        name: child.name,
        quantity: child.quantity,
        unitPrice: child.unitPrice,
        taxRate: child.taxRate,
        discountRate: child.discountRate,
        hasChildren: false,
        total: parentRowTotal({ ...child, children: [] }),
      });
    }
  }
  return flat;
}

export type BreakdownFlatRowField = 'name' | 'quantity' | 'unitPrice';

export type BreakdownTableMeta = {
  getRows: () => BreakdownParentForm[];
  onAddChild: (parentKey: string) => void;
  onRemoveParent: (key: string) => void;
  onRemoveChild: (parentKey: string, childKey: string) => void;
  onInsertParentAfter: (index: number) => void;
  onUpdateParent: (key: string, patch: Partial<BreakdownParentForm>) => void;
  onUpdateChild: (
    parentKey: string,
    childKey: string,
    patch: Partial<BreakdownLeafForm>,
  ) => void;
  /** `errorMap.onSubmit.fields` message for this flat row's field, if any. */
  getFieldError: (
    row: BreakdownFlatRow,
    field: BreakdownFlatRowField,
  ) => string | undefined;
};
