'use client';

import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';

type QuoteDetailSectionsProps = {
  sections: DocumentDto['sections'];
};

const KIND_LABELS: Record<DocumentDto['sections'][number]['kind'], string> = {
  icon_list: 'Lista con iconos',
  feature_group: 'Grupo de features',
  rich_text: 'Texto',
  /** Rendered separately by QuoteDetailSummary; excluded below to avoid duplication. */
  notes: 'Notas',
};

export function QuoteDetailSections({ sections }: QuoteDetailSectionsProps) {
  // Notes render as an itemized list in QuoteDetailSummary — skip here to
  // avoid rendering the same section twice.
  const visibleSections = sections.filter((section) => section.kind !== 'notes');
  if (visibleSections.length === 0) return null;

  return (
    <section className="space-y-3">
      <h2 className="font-sans text-lg font-semibold tracking-tight">
        Secciones
      </h2>
      <ul className="space-y-3">
        {visibleSections.map((section) => (
          <li
            key={section.id}
            className="rounded-xl border border-border bg-card p-4"
          >
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {KIND_LABELS[section.kind]}
            </p>
            <h3 className="mt-1 font-medium">{section.title}</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {section.items.map((item) => (
                <li key={item.id}>{item.text}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
