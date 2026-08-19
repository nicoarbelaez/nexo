import type { CollectionData } from '@/modules/pdf/types/collection';
import type { Issuer } from '@/modules/pdf/types/shared';
import { DocumentLayout } from '@/modules/pdf/layouts/document-layout';
import { ClientInfo } from '@/modules/pdf/components/sections/client-info';
import { CollectionTable } from '@/modules/pdf/components/sections/collection-table';
import { PaymentFooter } from '@/modules/pdf/components/sections/payment/payment-footer';
import { InfoCard } from '@/modules/pdf/components/primitives/info-card';

/**
 * `issuer` arrives already resolved — resolution happens once in
 * `services/render.tsx`, never inside a template.
 */
export type CollectionTemplateProps = Omit<
  CollectionData,
  'issuer' | 'documentId'
> & { issuer: Issuer };

export function CollectionTemplate({
  issuer,
  invoice,
  client,
  items,
  advances,
  notes,
}: CollectionTemplateProps) {
  return (
    <DocumentLayout
      title="Cuenta de Cobro"
      number={invoice.number}
      numberPrefix="CC-"
      numberPadding={3}
      date={invoice.date}
      issuer={issuer}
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
