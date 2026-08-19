'use client';

import { useState } from 'react';

import { QuoteFormDatosSection } from '@/modules/quotes/components/quote-form/quote-form-datos/quote-form-datos-section';
import { QuoteFormBreakdownSection } from '@/modules/quotes/components/quote-form/quote-form-breakdown/breakdown/breakdown-section';
import { QuoteFormFeaturesSection } from '@/modules/quotes/components/quote-form/quote-form-features/features-section';
import {
  applyTemplateToValues,
  type QuoteFormValues,
} from '@/modules/quotes/components/quote-form/quote-form-defaults';
import { QuoteFormNotesSection } from '@/modules/quotes/components/quote-form/quote-form-notes/notes/notes-section';
import { QuoteFormTotals } from '@/modules/quotes/components/quote-form/quote-form-totals';
import { QuoteFormTemplatePicker } from '@/modules/quotes/components/quote-form/quote-form-template-picker';
import type { QuoteFormApi } from '@/modules/quotes/components/quote-form/use-quote-form';
import { getQuoteTemplate } from '@/modules/quotes/lib/quote/quote-templates';

type QuoteFormBodyProps = {
  form: QuoteFormApi;
  lockedClientId?: string;
  mode?: 'create' | 'edit';
};

export function QuoteFormBody({
  form,
  lockedClientId,
  mode = 'create',
}: QuoteFormBodyProps) {
  const [templateId, setTemplateId] = useState('');

  function handleTemplateChange(nextId: string) {
    setTemplateId(nextId);
    if (!nextId) return;
    const template = getQuoteTemplate(nextId);
    if (!template) return;
    const current = form.state.values as QuoteFormValues;
    form.reset(applyTemplateToValues(current, template));
    setTemplateId(nextId);
  }

  return (
    <div className="space-y-8">
      <QuoteFormTemplatePicker value={templateId} onChange={handleTemplateChange} />

      <QuoteFormDatosSection form={form} lockedClientId={lockedClientId} mode={mode} />

      <QuoteFormFeaturesSection key={templateId || 'features'} form={form} />

      <QuoteFormBreakdownSection key={`breakdown-${templateId || 'default'}`} form={form} />

      <QuoteFormNotesSection key={`notes-${templateId || 'default'}`} form={form} />

      <QuoteFormTotals />
    </div>
  );
}
