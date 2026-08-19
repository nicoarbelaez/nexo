'use client';

import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';
import { formatMoney } from '@/shared/money/format-money';
import { moneyFromWire } from '@/shared/money/money-serialization';
import { formatQuoteNumber } from '@/modules/quotes/components/quotes/format/format-quote-number';
import { QuoteStatusBadge } from '@/modules/quotes/components/quote-detail/quote-status-badge';
import { resolveIcon } from '@/modules/pdf/utils/resolve-icon';

type QuoteDetailSummaryProps = {
  quote: DocumentDto;
};

function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium' }).format(
    new Date(iso),
  );
}

export function QuoteDetailSummary({ quote }: QuoteDetailSummaryProps) {
  const client = quote.clientSnapshot;
  const notesSection = quote.sections.find((section) => section.kind === 'notes');
  const notesItems = notesSection
    ? [...notesSection.items].sort((a, b) => a.position - b.position)
    : [];

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <p className="font-mono text-sm tabular-nums text-muted-foreground">
            {formatQuoteNumber(quote.number)}
            {quote.version > 1 ? ` · v${quote.version}` : null}
          </p>
          <h1 className="font-sans text-2xl font-bold tracking-tight">
            {quote.title}
          </h1>
          {quote.concept ? (
            <p className="text-sm text-muted-foreground">{quote.concept}</p>
          ) : null}
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <QuoteStatusBadge status={quote.effectiveStatus} />
          <p className="font-mono text-xl font-semibold tabular-nums">
            {formatMoney(moneyFromWire(quote.total).toNumber())}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Cliente</dt>
          <dd className="font-medium">
            {client?.displayName ?? '—'}
          </dd>
          {client?.email ? (
            <dd className="text-muted-foreground">{client.email}</dd>
          ) : null}
        </div>
        <div>
          <dt className="text-muted-foreground">Emisión</dt>
          <dd>{formatDate(quote.issueDate)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Vigencia</dt>
          <dd>{formatDate(quote.validUntil)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Ciudad</dt>
          <dd>{quote.city ?? '—'}</dd>
        </div>
      </dl>

      {notesSection && notesItems.length > 0 ? (
        <div>
          <h2 className="mb-1 text-sm font-medium text-muted-foreground">
            {notesSection.title}
          </h2>
          <ul className="max-h-32 space-y-1 overflow-y-auto text-sm">
            {notesItems.map((item) => (
              <li key={item.id} className="flex items-start gap-2">
                {item.icon ? (
                  <span className="mt-0.5 text-muted-foreground" aria-hidden>
                    {resolveIcon(item.icon, { size: 14 })}
                  </span>
                ) : null}
                <span className="whitespace-pre-wrap">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
