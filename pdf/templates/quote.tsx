import type { QuoteData } from "@/pdf/schemas/quote";
import { DocHeader } from "@/pdf/components/DocHeader";
import { QuoteTable } from "@/pdf/components/QuoteTable";

export function QuoteTemplate({
  reference,
  client,
  validUntil,
  items,
  subtotal,
  taxRate,
  tax,
  total,
  notes,
}: QuoteData) {
  return (
    <div className="p-10 font-sans max-w-3xl mx-auto">
      <DocHeader
        title="Quote"
        subtitle={reference ? `Ref: ${reference}` : undefined}
      />

      <div className="flex justify-between text-sm text-gray-600 mb-2">
        <p className="font-semibold text-gray-900 text-base">{client}</p>
        {validUntil && (
          <p>
            Válido hasta: <span className="font-medium">{validUntil}</span>
          </p>
        )}
      </div>

      <QuoteTable items={items} />

      <div className="mt-6 flex justify-end">
        <div className="text-sm space-y-1 min-w-48">
          <div className="flex justify-between gap-8">
            <span className="text-gray-600">Subtotal</span>
            <span>${subtotal.toLocaleString()}</span>
          </div>
          {tax !== undefined && (
            <div className="flex justify-between gap-8">
              <span className="text-gray-600">
                IVA{taxRate ? ` (${taxRate}%)` : ""}
              </span>
              <span>${tax.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between gap-8 border-t border-gray-300 pt-1 font-bold text-base">
            <span>Total</span>
            <span>${total.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {notes && (
        <div className="mt-8 p-4 bg-gray-50 rounded border border-gray-200">
          <p className="text-xs text-gray-500 font-medium mb-1 uppercase tracking-wide">
            Notas
          </p>
          <p className="text-sm text-gray-700">{notes}</p>
        </div>
      )}
    </div>
  );
}
