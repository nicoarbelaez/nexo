import type { CollectionData } from '@/pdf/schemas/collection';
import { DocumentLayout } from '@/pdf/layouts/DocumentLayout';
import { ClientInfo } from '@/pdf/components/ClientInfo';
import { CollectionTable } from '@/pdf/components/CollectionTable';
import { PaymentFooter } from '@/pdf/components/PaymentFooter';
import { resolveIssuer } from '@/pdf/config/issuer';
import { InfoCard } from '@/pdf/ui/InfoCard';

export function CollectionTemplate({
  issuer: issuerOverride,
  invoice,
  client,
  items,
  advances,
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
        <ClientInfo client={client} className="col-span-7" />

        <InfoCard title="Concepto:" className="col-span-5">
          <p className="text-xs leading-relaxed text-slate-600 italic">
            {invoice.concept}
          </p>
        </InfoCard>
      </div>

      <CollectionTable items={items} />

      <PaymentFooter
        items={items}
        issuer={issuer}
        advances={advances}
        notes={notes}
      />
    </DocumentLayout>
  );
}
