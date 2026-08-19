import { addDays, format } from 'date-fns';

import { itemsFromDto, paymentPlanFromDto } from '@/modules/documents/lib/document/document-item-input-from-dto';
import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';
import type { DocumentItemInput } from '@/modules/documents/schemas/document/document-item';
import {
  emptyPaymentPlan,
  type PaymentPlanForm,
} from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-keys';
import { paymentPlanFormFromInput } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-persist';
import type { QuoteTemplate } from '@/modules/quotes/lib/quote/quote-templates';

export type QuoteFormLeafItem = {
  name: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  discountRate: number | null;
};

export type QuoteFormParentItem = QuoteFormLeafItem & {
  children?: QuoteFormLeafItem[];
};

export type QuoteFormItem = QuoteFormLeafItem & {
  /** Group/card icon (only meaningful on root group items). */
  icon?: string;
  /** Group/card description (only meaningful on root group items). */
  description?: string;
  /** Nested rows (group → parents → leaves). */
  children?: QuoteFormParentItem[];
};

export type QuoteFormSection = {
  kind: 'icon_list' | 'feature_group' | 'rich_text' | 'notes';
  title: string;
  items: Array<{ text: string; icon?: string }>;
};

export type QuoteFormPaymentPlan = PaymentPlanForm;

export type QuoteFormValues = {
  clientId: string;
  /** Empty string until resolved/chosen — only ever sent when 2+ issuers exist. */
  issuerId: string;
  title: string;
  concept: string;
  city: string;
  issueDate: string;
  validUntil: string;
  currencyCode: string;
  items: QuoteFormItem[];
  sections: QuoteFormSection[];
  paymentPlan: QuoteFormPaymentPlan;
};

// Mirrors what `tablesToItems([emptyBreakdownTable()])` produces for a
// virgin table+row (group root + one blank child) — NOT a flat leaf. The
// breakdown UI always scaffolds "1 table, 1 row" (`itemsToTables` renders
// this identically either way), but the *validated* shape must be this
// nested one so an untouched submit surfaces both "título de tabla" and
// "concepto de la fila" as separate required errors instead of a single
// flat item that has no row to attach a per-row error to.
function emptyItem(): QuoteFormItem {
  return {
    name: '',
    quantity: 1,
    unitPrice: 0,
    taxRate: 0,
    discountRate: null,
    children: [
      {
        name: '',
        quantity: 1,
        unitPrice: 0,
        taxRate: 19,
        discountRate: null,
      },
    ],
  };
}

function mapDtoItemToForm(
  item: DocumentItemInput,
): QuoteFormItem {
  return {
    name: item.name,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    taxRate: item.taxRate,
    discountRate: item.discountRate ?? null,
    icon: item.icon,
    description: item.description,
    children: item.children?.map((parent) => ({
      name: parent.name,
      quantity: parent.quantity,
      unitPrice: parent.unitPrice,
      taxRate: parent.taxRate,
      discountRate: parent.discountRate ?? null,
      children: parent.children?.map((leaf) => ({
        name: leaf.name,
        quantity: leaf.quantity,
        unitPrice: leaf.unitPrice,
        taxRate: leaf.taxRate,
        discountRate: leaf.discountRate ?? null,
      })),
    })),
  };
}


function toDateInput(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return format(date, 'yyyy-MM-dd');
}

export function emptyDefaults(clientId?: string): QuoteFormValues {
  const today = new Date();
  return {
    clientId: clientId ?? '',
    issuerId: '',
    title: '',
    concept: '',
    city: '',
    issueDate: format(today, 'yyyy-MM-dd'),
    validUntil: format(addDays(today, 15), 'yyyy-MM-dd'),
    currencyCode: 'COP',
    items: [emptyItem()],
    sections: [],
    paymentPlan: emptyPaymentPlan(),
  };
}

export function defaultsFromQuote(quote: DocumentDto): QuoteFormValues {
  return {
    clientId: quote.clientId,
    issuerId: quote.issuerId,
    title: quote.title,
    concept: quote.concept ?? '',
    city: quote.city ?? '',
    issueDate: toDateInput(quote.issueDate),
    validUntil: quote.validUntil
      ? toDateInput(quote.validUntil)
      : format(addDays(new Date(quote.issueDate), 15), 'yyyy-MM-dd'),
    currencyCode: quote.currencyCode,
    items:
      quote.items.length > 0
        ? itemsFromDto(quote.items).map(mapDtoItemToForm)
        : [emptyItem()],
    sections: quote.sections.map((section) => ({
      kind: section.kind,
      title: section.title,
      items: section.items.map((item) => ({
        text: item.text,
        icon: item.icon ?? undefined,
      })),
    })),
    paymentPlan: paymentPlanFormFromInput(paymentPlanFromDto(quote.paymentPlan)),
  };
}

export function applyTemplateToValues(
  values: QuoteFormValues,
  template: QuoteTemplate,
): QuoteFormValues {
  return {
    ...values,
    sections: template.sections.map((section) => ({
      kind: section.kind,
      title: section.title,
      items: section.items.map((item) => ({
        text: item.text,
        icon: item.icon,
      })),
    })),
    paymentPlan: paymentPlanFormFromInput(template.paymentPlan),
  };
}

export { emptyItem };
