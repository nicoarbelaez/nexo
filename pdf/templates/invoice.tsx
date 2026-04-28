import type { InvoiceData } from "@/pdf/schemas/invoice";
import { DocHeader } from "@/pdf/components/DocHeader";
import { ItemsTable } from "@/pdf/components/ItemsTable";

export function InvoiceTemplate({ client, items, total }: InvoiceData) {
  return (
    <div className="p-10 font-sans max-w-2xl mx-auto">
      <DocHeader title="Cuenta de Cobro" />

      <p className="mt-4 text-gray-700">
        <span className="font-semibold">Cliente:</span> {client}
      </p>

      <ItemsTable items={items} />

      <div className="mt-6 flex justify-end">
        <p className="text-lg font-bold text-gray-900">
          Total: ${total.toLocaleString()}
        </p>
      </div>
    </div>
  );
}
