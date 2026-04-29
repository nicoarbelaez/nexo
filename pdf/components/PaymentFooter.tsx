import { Info } from '@/pdf/components/icons';
import type { CollectionItem, Issuer, Note } from '@/pdf/schemas/collection';
import { getAssetDataUrl } from '@/pdf/assets';
import { FinancialSummary } from '@/pdf/components/FinancialSummary';
import { PaymentMethods } from '@/pdf/components/shared/PaymentMethods';
import { SignatureBlock } from '@/pdf/components/shared/SignatureBlock';
import { BulletItem } from '@/pdf/components/shared/BulletItem';
import { Section } from '@/pdf/ui/Section';

type Props = { items: CollectionItem[]; issuer: Issuer; notes?: Note[] };

export function PaymentFooter({ items, issuer, notes }: Props) {
  const signatureUrl = getAssetDataUrl('public/pdf/firma.png');

  return (
    <div className="grid grid-cols-2 gap-10">
      <div className="flex flex-col gap-4">
        {notes && (
          <Section>
            <Section.Title
              title="Notas"
              icon={Info}
              className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800"
            />
            <Section.Content className="space-y-1 text-[11px] text-slate-500">
              {notes.map((note, index) => (
                <BulletItem key={index}>{note.text}</BulletItem>
              ))}
            </Section.Content>
          </Section>
        )}

        <SignatureBlock
          name={issuer.name}
          id={issuer.document}
          imageUrl={signatureUrl}
          note={issuer.signature.note}
        />
      </div>
      <div className="flex flex-col gap-4">
        <FinancialSummary items={items} />

        <PaymentMethods />
      </div>
    </div>
  );
}
