import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { QuoteData } from '@/pdf/schemas/quote';
import { DocumentLayout } from '@/pdf/layouts/DocumentLayout';
import { ClientInfo } from '@/pdf/components/ClientInfo';
import { InfoCard } from '@/pdf/ui/InfoCard';
import { Section } from '@/pdf/ui/Section';
import { FeatureCard } from '@/pdf/components/shared/FeatureCard';
import { Block } from '@/pdf/ui/Block';
import { Calendar, Wallet } from '@/pdf/components/icons';
import { BillingTable } from '@/pdf/components/BillingTable';
import { PaymentProjectionTable } from '@/pdf/components/PaymentProjectionTable';

export function QuoteTemplate({
  quote,
  client,
  features,
  billingInfo,
  paymentProjection,
}: QuoteData) {
  return (
    <DocumentLayout
      title="Cotización"
      number={quote.number}
      numberPrefix="CT-"
      numberPadding={3}
      date={quote.date}
      validUntilDate={quote.validUntil}
    >
      <div className="grid grid-cols-12 items-start gap-6">
        <ClientInfo client={client} className="col-span-5" />

        <InfoCard className="col-span-7">
          <p className="text-xs leading-relaxed text-slate-700">
            Hola, <strong className="text-brand-600">{client.name}</strong>
          </p>

          <br />

          <div className="text-xs leading-relaxed text-slate-700">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {quote.concept}
            </ReactMarkdown>
          </div>
        </InfoCard>
      </div>

      {features && (
        <Section>
          <Section.Title>Principales funcionalidades</Section.Title>
          <Section.Content className="grid grid-cols-3 gap-5">
            {features.map((feature, index) => (
              <FeatureCard key={index} {...feature} />
            ))}
          </Section.Content>
        </Section>
      )}

      {(billingInfo || paymentProjection) && (
        <Section>
          <Section.Title>Desglose de la cotización</Section.Title>

          <Section.Content className="flex flex-col gap-4">
            {billingInfo && (
              <Block>
                <Block.Title
                  title={billingInfo.title}
                  icon={Wallet}
                  iconSize={14}
                />
                <Block.Content>
                  <BillingTable
                    items={billingInfo.items}
                    size="md"
                    footerNote={billingInfo.note}
                  />
                </Block.Content>
              </Block>
            )}

            {paymentProjection && (
              <Block>
                <Block.Title
                  title={paymentProjection.title}
                  icon={Calendar}
                  iconSize={14}
                />
                <Block.Content>
                  <PaymentProjectionTable {...paymentProjection} size="md" />
                </Block.Content>
              </Block>
            )}
          </Section.Content>
        </Section>
      )}
    </DocumentLayout>
  );
}
