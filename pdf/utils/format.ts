import type { CollectionItem } from '@/pdf/schemas/collection';

const copFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

export function formatCOP(n: number): string {
  return copFormatter.format(n);
}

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
