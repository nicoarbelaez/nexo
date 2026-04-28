import type { InvoiceItem } from "@/pdf/schemas/invoice";

export function ItemsTable({ items }: { items: InvoiceItem[] }) {
  return (
    <table className="w-full mt-5 border-collapse">
      <thead>
        <tr>
          <th className="border p-2">Concepto</th>
          <th className="border p-2">Valor</th>
        </tr>
      </thead>

      <tbody>
        {items.map((item, i) => (
          <tr key={i}>
            <td className="border p-2">{item.name}</td>
            <td className="border p-2">
              ${item.price.toLocaleString()}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}