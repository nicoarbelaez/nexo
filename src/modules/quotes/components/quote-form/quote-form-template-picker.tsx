'use client';

import { OptionSelect } from '@/shared/forms/option/option-select';
import { listQuoteTemplates } from '@/modules/quotes/lib/quote/quote-templates';

type QuoteFormTemplatePickerProps = {
  value: string;
  onChange: (templateId: string) => void;
  disabled?: boolean;
};

export function QuoteFormTemplatePicker({
  value,
  onChange,
  disabled,
}: QuoteFormTemplatePickerProps) {
  const options = [
    { value: '', label: 'Sin plantilla' },
    ...listQuoteTemplates().map((template) => ({
      value: template.id,
      label: template.name,
    })),
  ];

  return (
    <OptionSelect
      id="quote-template"
      name="quote-template"
      label="Plantilla"
      options={options}
      value={value}
      onChange={onChange}
      disabled={disabled}
      placeholder="Opcional"
    />
  );
}
