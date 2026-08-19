export const MIN_BREAKDOWN_TABLES = 1;
export const MAX_BREAKDOWN_TABLES = 6;
export const MIN_BREAKDOWN_PARENT_ROWS = 1;
export const MAX_BREAKDOWN_PARENT_ROWS = 20;
export const MAX_BREAKDOWN_CHILD_ROWS = 20;

export type BreakdownLeafForm = {
  key: string;
  name: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  discountRate: number | null;
};

/** Parent row: editable as a leaf when `children` is empty; otherwise aggregates children. */
export type BreakdownParentForm = BreakdownLeafForm & {
  children: BreakdownLeafForm[];
};

export type BreakdownTableForm = {
  key: string;
  icon: string;
  title: string;
  description: string;
  rows: BreakdownParentForm[];
};

let breakdownKeySeq = 0;

/** Stable UI key; not persisted. */
export function createBreakdownKey(prefix = 'brk'): string {
  breakdownKeySeq += 1;
  return `${prefix}-${breakdownKeySeq}`;
}

export function resetBreakdownKeySeqForTests() {
  breakdownKeySeq = 0;
}

export function emptyBreakdownLeaf(
  overrides: Partial<BreakdownLeafForm> = {},
): BreakdownLeafForm {
  return {
    key: createBreakdownKey('leaf'),
    name: '',
    quantity: 1,
    unitPrice: 0,
    taxRate: 19,
    discountRate: null,
    ...overrides,
  };
}

export function emptyBreakdownParent(
  overrides: Partial<Omit<BreakdownParentForm, 'children'>> & {
    children?: BreakdownLeafForm[];
  } = {},
): BreakdownParentForm {
  const { children, ...rest } = overrides;
  return {
    ...emptyBreakdownLeaf({ key: createBreakdownKey('parent'), ...rest }),
    children: children ?? [],
  };
}

export function emptyBreakdownTable(
  overrides: Partial<BreakdownTableForm> = {},
): BreakdownTableForm {
  return {
    key: createBreakdownKey('table'),
    icon: '',
    title: '',
    description: '',
    rows: [emptyBreakdownParent()],
    ...overrides,
  };
}
