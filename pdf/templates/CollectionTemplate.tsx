import type { CollectionData } from '@/pdf/schemas/collection';
import { DocumentLayout } from '@/pdf/layouts/DocumentLayout';
import { PartyInfo } from '@/pdf/components/PartyInfo';
import { CollectionTable } from '@/pdf/components/CollectionTable';
import { PaymentFooter } from '@/pdf/components/PaymentFooter';
import { resolveIssuer } from '@/pdf/config/issuer';

export function CollectionTemplate({
  issuer: issuerOverride,
  invoice,
  client,
  items,
  notes,
}: CollectionData) {
  const issuer = resolveIssuer(issuerOverride);

  return (
    <DocumentLayout
      title="Cuenta de Cobro"
      number={invoice.number}
      numberPrefix="CC-"
      numberPadding={3}
      date={invoice.date}
      issuer={issuerOverride}
    >
      <div className="grid grid-cols-12 gap-6">
        <PartyInfo issuer={issuer} client={client} />

        <div className="col-span-5 rounded-xl border border-slate-100 bg-slate-50 p-5">
          <h3 className="mb-3 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
            Concepto:
          </h3>
          <p className="text-xs leading-relaxed text-slate-600 italic">
            {invoice.concept}
          </p>
        </div>
      </div>

      <CollectionTable items={items} />

      <PaymentFooter items={items} issuer={issuer} notes={notes} />
    </DocumentLayout>
  );
}
