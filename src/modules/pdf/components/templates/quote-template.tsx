import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { QuoteData } from '@/modules/pdf/types/quote';
import type { Issuer } from '@/modules/pdf/types/shared';
import { DocumentLayout } from '@/modules/pdf/layouts/document-layout';
import { ClientInfo } from '@/modules/pdf/components/sections/client-info';
import { InfoCard } from '@/modules/pdf/components/primitives/info-card';
import { Section } from '@/modules/pdf/components/primitives/section';
import { FeatureCard } from '@/modules/pdf/components/blocks/feature-card';
import { Block } from '@/modules/pdf/components/primitives/block';
import { Calendar, ChevronRight, Wallet } from '@/modules/pdf/components/primitives/icons';
import { BillingTable } from '@/modules/pdf/components/sections/billing-table';
import { PaymentProjectionTable } from '@/modules/pdf/components/sections/payment/payment-projection-table';
import { IconList } from '@/modules/pdf/components/blocks/icon-list';
import { ProposalSummary } from '@/modules/pdf/components/sections/proposal-summary';
import { getIssuerLogoUrl } from '@/modules/pdf/config/issuer';
import { getQuoteFooterItems } from '@/modules/pdf/config/footer';
import { cn } from '@/lib/utils';

/**
 * `issuer` arrives already resolved (real per-document issuer or the
 * placeholder fallback) — resolution happens once in `services/render.tsx`,
 * never inside a template.
 */
export type QuoteTemplateProps = Omit<QuoteData, 'issuer' | 'documentId'> & {
  issuer: Issuer;
};

export function QuoteTemplate({
  issuer,
  quote,
  client,
  features,
  billingInfo,
  billingGroups,
  paymentProjection,
  serviceWarranty,
  discount,
  recurringCosts,
  showRecurringTotal,
}: QuoteTemplateProps) {
  const logoUrl = getIssuerLogoUrl(issuer.logoUrl);
  const footerItems = getQuoteFooterItems(issuer);
  const groups =
    billingGroups && billingGroups.length > 0
      ? billingGroups
      : billingInfo
        ? [billingInfo]
        : [];

  const grossTotal = groups.reduce(
    (acc, group) =>
      acc +
      group.items.reduce(
        (sum, item) =>
          sum +
          (item.subItems?.length
            ? item.subItems.reduce((s, sub) => s + sub.total, 0)
            : item.unitPrice != null && item.cant != null
              ? item.unitPrice * item.cant
              : (item.unitPrice ?? 0)),
        0,
      ),
    0,
  );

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
      issuer={issuer}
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

      {(groups.length > 0 || paymentProjection) && (
        <Section>
          <Section.Title>Desglose de la cotización</Section.Title>

          <Section.Content className="flex flex-col gap-4">
            {groups.map((group) => (
              <Block key={group.title}>
                <Block.Title
                  title={group.title}
                  icon={Wallet}
                  iconSize={14}
                />
                <Block.Content>
                  <BillingTable
                    items={group.items}
                    size="md"
                    footerNote={group.note}
                  />
                </Block.Content>
              </Block>
            ))}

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

      {(serviceWarranty || groups.length > 0) && (
        <div
          className={cn(
            'grid items-start gap-5',
            serviceWarranty && groups.length > 0 ? 'grid-cols-2' : 'grid-cols-1',
          )}
        >
          {serviceWarranty && <IconList {...serviceWarranty} />}
          {groups.length > 0 && (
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
