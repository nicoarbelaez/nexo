import type { QuoteData } from '@/pdf/schemas/quote';
import { DocHeader } from '@/pdf/components/DocHeader';
import { QuoteTable } from '@/pdf/components/QuoteTable';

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
    <div className="mx-auto max-w-3xl p-10 font-sans">
      <DocHeader
        title="Quote"
        subtitle={reference ? `Ref: ${reference}` : undefined}
      />

      <div className="mb-2 flex justify-between text-sm text-gray-600">
        <p className="text-base font-semibold text-gray-900">{client}</p>
        {validUntil && (
          <p>
            Válido hasta: <span className="font-medium">{validUntil}</span>
          </p>
        )}
      </div>

      <QuoteTable items={items} />

      <div className="mt-6 flex justify-end">
        <div className="min-w-48 space-y-1 text-sm">
          <div className="flex justify-between gap-8">
            <span className="text-gray-600">Subtotal</span>
            <span>${subtotal.toLocaleString()}</span>
          </div>
          {tax !== undefined && (
            <div className="flex justify-between gap-8">
              <span className="text-gray-600">
                IVA{taxRate ? ` (${taxRate}%)` : ''}
              </span>
              <span>${tax.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between gap-8 border-t border-gray-300 pt-1 text-base font-bold">
            <span>Total</span>
            <span>${total.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {notes && (
        <div className="mt-8 rounded border border-gray-200 bg-gray-50 p-4">
          <p className="mb-1 text-xs font-medium tracking-wide text-gray-500 uppercase">
            Notas
          </p>
          <p className="text-sm text-gray-700">{notes}</p>
        </div>
      )}
    </div>
  );
}
