import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { QuoteData } from '@/pdf/schemas/quote';
import { DocumentLayout } from '@/pdf/layouts/DocumentLayout';
// import { resolveIssuer } from '@/pdf/config/issuer';
import { ClientInfo } from '@/pdf/components/ClientInfo';
import { InfoCard } from '@/pdf/ui/InfoCard';
import { Section } from '../ui/Section';
import { FeatureCard } from '../components/shared/FeatureCard';

export function QuoteTemplate({
  // issuer: issuerOverride,
  quote,
  client,
  features,
}: QuoteData) {
  // const issuer = resolveIssuer(issuerOverride);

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
        <Section title="Principales funcionalidades">
          <div className="grid grid-cols-3 gap-5">
            {features.map((feature, index) => (
              <FeatureCard key={index} {...feature} />
            ))}
          </div>
        </Section>
      )}
    </DocumentLayout>
  );
}
