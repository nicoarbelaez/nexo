import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Info } from '@/modules/pdf/components/primitives/icons';
import type { Advance, CollectionItem, Note } from '@/modules/pdf/types/collection';
import type { Issuer } from '@/modules/pdf/types/shared';
import { getAssetDataUrl } from '@/modules/pdf/infrastructure/assets';
import { FinancialSummary } from '@/modules/pdf/components/sections/financial-summary';
import { PaymentMethods } from '@/modules/pdf/components/blocks/payment-methods';
import { SignatureBlock } from '@/modules/pdf/components/blocks/signature-block';
import { BulletItem } from '@/modules/pdf/components/blocks/bullet-item';
import { Block } from '@/modules/pdf/components/primitives/block';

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
            <Block.Content className="text-2xs max-h-28 space-y-1 overflow-y-auto text-slate-500">
              {notes.map((note, index) => (
                <BulletItem key={index}>
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      p: ({ children }) => <>{children}</>,
                      strong: ({ children }) => (
                        <strong className="font-semibold text-slate-800">
                          {children}
                        </strong>
                      ),
                    }}
                  >
                    {note.text}
                  </ReactMarkdown>
                </BulletItem>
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
