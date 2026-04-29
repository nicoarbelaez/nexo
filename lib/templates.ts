export const TEMPLATE_KEYS = ['collection', 'quote'] as const;

export type TemplateKey = (typeof TEMPLATE_KEYS)[number];

export const TEMPLATE_META: Record<TemplateKey, { label: string }> = {
  collection: { label: 'Cuenta de Cobro' },
  quote: { label: 'Presupuesto' },
};

export function isTemplateKey(value: unknown): value is TemplateKey {
  return TEMPLATE_KEYS.includes(value as TemplateKey);
}
