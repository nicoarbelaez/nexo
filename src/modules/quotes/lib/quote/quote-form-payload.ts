import { paymentPlanToPersist } from '@/modules/quotes/components/quote-form/quote-form-breakdown/payment-plan/payment-plan-persist';
import type {
  QuoteFormItem,
  QuoteFormLeafItem,
  QuoteFormParentItem,
  QuoteFormValues,
} from '@/modules/quotes/components/quote-form/quote-form-defaults';

function mapLeaf(item: QuoteFormLeafItem) {
  return {
    name: item.name,
    quantity: Number(item.quantity),
    unitPrice: Number(item.unitPrice),
    taxRate: Number(item.taxRate),
    discountRate:
      item.discountRate == null || item.discountRate === ('' as never)
        ? null
        : Number(item.discountRate),
  };
}

function mapParent(item: QuoteFormParentItem) {
  const mapped = {
    ...mapLeaf(item),
    children: item.children?.map(mapLeaf),
  };
  if (!mapped.children?.length) {
    const { children: _drop, ...rest } = mapped;
    return rest;
  }
  return mapped;
}

function mapItem(item: QuoteFormItem) {
  const mapped = {
    ...mapLeaf(item),
    icon: item.icon || undefined,
    children: item.children?.map(mapParent),
  };
  if (!mapped.icon) delete mapped.icon;
  if (!mapped.children?.length) delete mapped.children;
  return mapped;
}

export function toSubmitPayload(value: QuoteFormValues) {
  return {
    clientId: value.clientId,
    // Omitted (not sent as '') when unset — a single-issuer install never
    // fills this field, and the server auto-defaults on `undefined`, not on
    // an empty string (`resolveQuoteIssuerId`).
    issuerId: value.issuerId || undefined,
    title: value.title,
    concept: value.concept || undefined,
    city: value.city || undefined,
    issueDate: value.issueDate,
    validUntil: value.validUntil,
    currencyCode: value.currencyCode,
    items: value.items.map(mapItem),
    sections: value.sections
      .map((section) => ({
        kind: section.kind,
        title: section.title,
        items: section.items
          .map((item) => ({
            text: item.text,
            icon: item.icon,
          }))
          .filter((item) => item.text.trim().length > 0),
      }))
      .filter((section) => section.items.length > 0),
    paymentPlan: paymentPlanToPersist(value.paymentPlan),
  };
}
