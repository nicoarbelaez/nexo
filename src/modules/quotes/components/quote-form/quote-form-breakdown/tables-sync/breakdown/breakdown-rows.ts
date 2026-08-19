import {
  emptyBreakdownLeaf,
  emptyBreakdownParent,
  MAX_BREAKDOWN_CHILD_ROWS,
  MAX_BREAKDOWN_PARENT_ROWS,
  MIN_BREAKDOWN_PARENT_ROWS,
  type BreakdownLeafForm,
  type BreakdownParentForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/item-keys';

export function insertParentAfter(
  rows: BreakdownParentForm[],
  index: number,
): BreakdownParentForm[] {
  if (rows.length >= MAX_BREAKDOWN_PARENT_ROWS) return rows;
  const next = [...rows];
  next.splice(index + 1, 0, emptyBreakdownParent());
  return next;
}

export function addChildToParent(
  rows: BreakdownParentForm[],
  parentKey: string,
): BreakdownParentForm[] {
  return rows.map((row) => {
    if (row.key !== parentKey) return row;
    if (row.children.length >= MAX_BREAKDOWN_CHILD_ROWS) return row;
    return {
      ...row,
      children: [...row.children, emptyBreakdownLeaf()],
      quantity: 1,
      unitPrice: 0,
    };
  });
}

export function removeParentRow(
  rows: BreakdownParentForm[],
  key: string,
): BreakdownParentForm[] {
  if (rows.length <= MIN_BREAKDOWN_PARENT_ROWS) return rows;
  return rows.filter((row) => row.key !== key);
}

export function removeChildRow(
  rows: BreakdownParentForm[],
  parentKey: string,
  childKey: string,
): BreakdownParentForm[] {
  return rows.map((row) => {
    if (row.key !== parentKey) return row;
    return {
      ...row,
      children: row.children.filter((child) => child.key !== childKey),
    };
  });
}

export function updateParentRow(
  rows: BreakdownParentForm[],
  key: string,
  patch: Partial<BreakdownParentForm>,
): BreakdownParentForm[] {
  return rows.map((row) => (row.key === key ? { ...row, ...patch } : row));
}

export function updateChildRow(
  rows: BreakdownParentForm[],
  parentKey: string,
  childKey: string,
  patch: Partial<BreakdownLeafForm>,
): BreakdownParentForm[] {
  return rows.map((row) => {
    if (row.key !== parentKey) return row;
    return {
      ...row,
      children: row.children.map((child) =>
        child.key === childKey ? { ...child, ...patch } : child,
      ),
    };
  });
}
