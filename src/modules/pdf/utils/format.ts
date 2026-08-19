import type { CollectionItem } from '@/modules/pdf/types/collection';

function itemVal(item: CollectionItem): number {
  return item.subItems?.length
    ? item.subItems.reduce((acc, s) => acc + (s.val ?? 0), 0)
    : (item.val ?? 0);
}

function itemPayment(item: CollectionItem): number {
  return item.subItems?.length
    ? item.subItems.reduce((acc, s) => acc + (s.payment ?? 0), 0)
    : (item.payment ?? 0);
}

export function computeTotals(items: CollectionItem[]) {
  const projectTotal = items.reduce((acc, i) => acc + itemVal(i), 0);
  const subtotal = items.reduce((acc, i) => acc + itemPayment(i), 0);
  return {
    projectTotal,
    subtotal,
    outstandingBalance: projectTotal - subtotal,
  };
}