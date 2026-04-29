import type { QuoteData } from '@/pdf/schemas/quote';

export const mockQuote: QuoteData = {
  reference: 'PRE-2026-001',
  client: 'DANYS TORTAS',
  validUntil: '2026-05-28',
  items: [
    {
      name: 'Desarrollo Web',
      description: 'Diseño y desarrollo de plataforma e-commerce',
      quantity: 1,
      unitPrice: 3000000,
      total: 3000000,
    },
    {
      name: 'Integración IA',
      description: 'Módulo de recomendaciones con IA',
      quantity: 1,
      unitPrice: 115000,
      total: 115000,
    },
  ],
  subtotal: 3115000,
  taxRate: 19,
  tax: 591850,
  total: 3706850,
  notes: 'Precio válido por 30 días. Incluye soporte post-lanzamiento.',
};
