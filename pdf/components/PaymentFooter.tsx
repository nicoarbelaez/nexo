import { Info } from '@/pdf/components/icons';
import type { Advance, CollectionItem, Note } from '@/pdf/schemas/collection';
import type { Issuer } from '@/pdf/schemas/shared';
import { getAssetDataUrl } from '@/pdf/assets';
import { FinancialSummary } from '@/pdf/components/FinancialSummary';
import { PaymentMethods } from '@/pdf/components/shared/PaymentMethods';
import { SignatureBlock } from '@/pdf/components/shared/SignatureBlock';
import { BulletItem } from '@/pdf/components/shared/BulletItem';
import { Block } from '@/pdf/ui/Block';

type Props = {
  items: CollectionItem[];
  issuer: Issuer;
  advances?: Advance[];
  notes?: Note[];
};

export function PaymentFooter({ items, issuer, advances, notes }: Props) {
  const signatureUrl = getAssetDataUrl('public/pdf/firma.png');

  return (
    <div className="grid grid-cols-2 gap-10">
      <div className="flex flex-col gap-4">
        {notes && (
          <Block>
            <Block.Title
              title="Notas"
              icon={Info}
              className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800"
            />
            <Block.Content className="space-y-1 text-[11px] text-slate-500">
              {notes.map((note, index) => (
                <BulletItem key={index}>{note.text}</BulletItem>
              ))}
            </Block.Content>
          </Block>
        )}

        <SignatureBlock
          name={issuer.name}
          id={issuer.document}
          imageUrl={signatureUrl}
          note={issuer.signature.note}
        />
      </div>
      <div className="flex flex-col gap-4">
        <FinancialSummary items={items} advances={advances} />

        <PaymentMethods />
      </div>
    </div>
  );
}
