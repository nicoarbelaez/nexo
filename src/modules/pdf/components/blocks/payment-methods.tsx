import { Wallet } from '@/modules/pdf/components/primitives/icons';
import { getAssetDataUrl } from '@/modules/pdf/infrastructure/assets';
import { Block } from '@/modules/pdf/components/primitives/block';

export const PAYMENT_LOGOS = [
  {
    file: 'public/pdf/payment-methods/bre-b.svg',
    alt: 'Bre-B',
    text: '@9001234567',
  },
  {
    file: 'public/pdf/payment-methods/nequi.svg',
    alt: 'Nequi',
    text: '3001234567',
  },
  {
    file: 'public/pdf/payment-methods/daviplata.svg',
    alt: 'Daviplata',
    text: '3001234567',
  },
];

export function PaymentMethods() {
  return (
    <Block>
      <Block.Title title="Medios de pago" icon={Wallet} />
      <Block.Content className="flex w-full items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
        {PAYMENT_LOGOS.map(({ file, alt, text }) => {
          const src = getAssetDataUrl(file);

          return (
            <div
              key={alt}
              className="flex flex-1 flex-col items-center gap-1 text-center"
            >
              {src ? (
                <img
                  src={src}
                  alt={alt}
                  className="h-5 w-auto object-contain"
                />
              ) : (
                <span className="text-xs text-slate-500">{alt}</span>
              )}

              <span className="text-2xs font-semibold text-slate-500">
                {text}
              </span>
            </div>
          );
        })}
      </Block.Content>
    </Block>
  );
}
