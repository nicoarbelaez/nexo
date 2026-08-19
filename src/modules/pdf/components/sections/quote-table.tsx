import type { QuoteItem } from '@/modules/pdf/types/quote';

export function QuoteTable({ items }: { items: QuoteItem[] }) {
  return (
    <table className="mt-6 w-full border-collapse text-sm">
      <thead>
        <tr className="bg-gray-100">
          <th className="border border-gray-300 p-2 text-left">Descripción</th>
          <th className="w-16 border border-gray-300 p-2 text-center">Cant.</th>
          <th className="w-32 border border-gray-300 p-2 text-right">
            Precio unit.
          </th>
          <th className="w-32 border border-gray-300 p-2 text-right">Total</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item, i) => (
          <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
            <td className="border border-gray-300 p-2">
              <span className="font-medium">{item.name}</span>
              {item.description && (
                <p className="mt-0.5 text-xs text-gray-500">
                  {item.description}
                </p>
              )}
            </td>
            <td className="border border-gray-300 p-2 text-center">
              {item.quantity}
            </td>
            <td className="border border-gray-300 p-2 text-right">
              ${item.unitPrice.toLocaleString()}
            </td>
            <td className="border border-gray-300 p-2 text-right font-medium">
              ${item.total.toLocaleString()}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
