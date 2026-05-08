import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { QuoteData } from '@/pdf/schemas/quote';
import { DocumentLayout } from '@/pdf/layouts/DocumentLayout';
import { ClientInfo } from '@/pdf/components/ClientInfo';
import { InfoCard } from '@/pdf/ui/InfoCard';
import { Section } from '@/pdf/ui/Section';
import { FeatureCard } from '@/pdf/components/shared/FeatureCard';
import { Block } from '@/pdf/ui/Block';
import { Calendar, ChevronRight, Wallet } from '@/pdf/components/icons';
import { BillingTable } from '@/pdf/components/BillingTable';
import { PaymentProjectionTable } from '@/pdf/components/PaymentProjectionTable';
import { IconList } from '@/pdf/components/shared/IconList';
import { ProposalSummary } from '@/pdf/components/ProposalSummary';
import { resolveIssuer, getIssuerLogoUrl } from '@/pdf/config/issuer';
import { getQuoteFooterItems } from '@/pdf/config/footer';
import { cn } from '@/lib/utils';

export function QuoteTemplate({
  issuer: issuerOverride,
  quote,
  client,
  features,
  billingInfo,
  paymentProjection,
  serviceWarranty,
  discount,
  recurringCosts,
  showRecurringTotal,
}: QuoteData) {
  const issuer = resolveIssuer(issuerOverride);
  const logoUrl = getIssuerLogoUrl();
  const footerItems = getQuoteFooterItems(issuer);

  const grossTotal = billingInfo
    ? billingInfo.items.reduce(
        (acc, item) =>
          acc +
          (item.subItems?.length
            ? item.subItems.reduce((s, sub) => s + sub.total, 0)
            : item.unitPrice != null && item.cant != null
              ? item.unitPrice * item.cant
              : (item.unitPrice ?? 0)),
        0,
      )
    : 0;

  const footer = (
    <footer className="relative bg-slate-800 px-10 py-5">
      <div className="pointer-events-none absolute top-1/2 left-8 -translate-y-1/2 opacity-50">
        <img src={logoUrl} alt="Logo" className="h-10 w-10 object-contain" />
      </div>
      <div className="text-3xs flex flex-col items-center gap-1 leading-relaxed text-slate-400">
        {footerItems.map((item, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <ChevronRight size={9} className="shrink-0 text-blue-400" />
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ children }) => <span>{children}</span>,
                a: ({ href, children }) => (
                  <a
                    href={href}
                    className="inline-flex items-center gap-1 font-medium text-blue-400"
                  >
                    {children}
                  </a>
                ),
              }}
            >
              {item}
            </ReactMarkdown>
          </div>
        ))}
      </div>
    </footer>
  );

  return (
    <DocumentLayout
      footer={footer}
      title="Cotización"
      number={quote.number}
      numberPrefix="CT-"
      numberPadding={3}
      date={quote.date}
      validUntilDate={quote.validUntil}
    >
      <div className="grid grid-cols-12 items-start gap-6">
        <ClientInfo client={client} className="col-span-5" />

        <InfoCard className="col-span-7 text-xs">
          <p className="leading-relaxed text-slate-700">
            Hola, <strong className="text-brand-600">{client.company}</strong>
          </p>

          <br />

          <div className="leading-relaxed text-slate-700">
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

      {(serviceWarranty || billingInfo) && (
        <div
          className={cn(
            'grid items-start gap-5',
            serviceWarranty && billingInfo ? 'grid-cols-2' : 'grid-cols-1',
          )}
        >
          {serviceWarranty && <IconList {...serviceWarranty} />}
          {billingInfo && (
            <ProposalSummary
              grossTotal={grossTotal}
              discount={discount}
              recurringCosts={recurringCosts}
              showRecurringTotal={showRecurringTotal}
            />
          )}
        </div>
      )}
    </DocumentLayout>
  );
}
