import type { QuoteItem } from "@/pdf/schemas/quote";

export function QuoteTable({ items }: { items: QuoteItem[] }) {
  return (
    <table className="w-full mt-6 border-collapse text-sm">
      <thead>
        <tr className="bg-gray-100">
          <th className="border border-gray-300 p-2 text-left">Descripción</th>
          <th className="border border-gray-300 p-2 text-center w-16">Cant.</th>
          <th className="border border-gray-300 p-2 text-right w-32">
            Precio unit.
          </th>
          <th className="border border-gray-300 p-2 text-right w-32">Total</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item, i) => (
          <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
            <td className="border border-gray-300 p-2">
              <span className="font-medium">{item.name}</span>
              {item.description && (
                <p className="text-gray-500 text-xs mt-0.5">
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
