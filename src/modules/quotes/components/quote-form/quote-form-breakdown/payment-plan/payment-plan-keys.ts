export const MAX_PAYMENT_COLUMNS = 12;
export const MAX_PAYMENT_ROWS = 50;

export type PaymentPlanBasis = 'percent' | 'amount';

export type PaymentPlanCellForm = {
  percent: number | null;
  amount: number | null;
};

/** UI key doubles as the persisted `columnKey` — document-scoped, stable. */
export type PaymentPlanColumnForm = {
  key: string;
  header: string;
  basis: PaymentPlanBasis;
};

export type PaymentPlanRowForm = {
  /** UI-only stable key, not persisted. */
  key: string;
  concept: string;
  total: number;
  cells: Record<string, PaymentPlanCellForm>;
};

export type PaymentPlanForm = {
  columns: PaymentPlanColumnForm[];
  rows: PaymentPlanRowForm[];
};

let paymentPlanKeySeq = 0;

/** Stable UI key; lowercase alnum + dash so it also satisfies the column-key regex. */
export function createPaymentPlanKey(prefix = 'pp'): string {
  paymentPlanKeySeq += 1;
  return `${prefix}-${paymentPlanKeySeq}`;
}

export function resetPaymentPlanKeySeqForTests() {
  paymentPlanKeySeq = 0;
}

export function emptyPaymentPlanColumn(
  overrides: Partial<PaymentPlanColumnForm> = {},
): PaymentPlanColumnForm {
  return {
    key: createPaymentPlanKey('col'),
    header: '',
    basis: 'percent',
    ...overrides,
  };
}

export function emptyPaymentPlanRow(
  overrides: Partial<PaymentPlanRowForm> = {},
): PaymentPlanRowForm {
  return {
    key: createPaymentPlanKey('row'),
    concept: '',
    total: 0,
    cells: {},
    ...overrides,
  };
}

export function emptyPaymentPlan(): PaymentPlanForm {
  return { columns: [], rows: [] };
}
