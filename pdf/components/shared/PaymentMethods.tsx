import { Wallet } from '@/pdf/components/icons';
import { getAssetDataUrl } from '@/pdf/assets';
import { Section } from '@/pdf/ui/Section';

export const PAYMENT_LOGOS = [
  {
    file: 'public/pdf/payment-methods/bre-b.svg',
    alt: 'Bre-B',
    text: '@1107840352',
  },
  {
    file: 'public/pdf/payment-methods/nequi.svg',
    alt: 'Nequi',
    text: '3226784229',
  },
  {
    file: 'public/pdf/payment-methods/daviplata.svg',
    alt: 'Daviplata',
    text: '3226784229',
  },
];

export function PaymentMethods() {
  return (
    <Section>
      <Section.Title title="Medios de pago" icon={Wallet} />
      <Section.Content className="flex w-full items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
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

              <span className="text-[10px] font-semibold text-slate-500">
                {text}
              </span>
            </div>
          );
        })}
      </Section.Content>
    </Section>
  );
}
