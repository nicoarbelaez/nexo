import type { DocumentSectionInput } from '@/modules/documents/schemas/document/document-section';
import type { PaymentPlanInput } from '@/modules/documents/schemas/payment-plan';

export type QuoteTemplate = {
  id: string;
  name: string;
  description: string;
  sections: DocumentSectionInput[];
  paymentPlan: PaymentPlanInput;
};

const WEB_PROJECT: QuoteTemplate = {
  id: 'web-project',
  name: 'Proyecto web',
  description: 'Garantía, features y pagos 50/50 para sitios web',
  sections: [
    {
      kind: 'icon_list',
      title: 'Servicio y Garantía',
      items: [
        {
          icon: 'shield',
          text: 'Incluye **1 mes de garantía** después de la entrega final.',
        },
        {
          icon: 'tool',
          text: 'Durante ese mes se atienden correcciones sobre lo ya entregado, sin costo adicional.',
        },
        {
          icon: 'edit',
          text: 'El diseño incluye hasta **3 rondas de revisión** antes de pasar a desarrollo.',
        },
        {
          icon: 'clock',
          text: 'Plazo estimado de entrega: **2 semanas** desde la aprobación del diseño.',
        },
        {
          icon: 'alert-circle',
          text: 'Cambios adicionales fuera del alcance se cotizan por separado.',
        },
      ],
    },
    {
      kind: 'feature_group',
      title: 'Diseño y Contenido',
      items: [
        {
          icon: 'layout',
          text: 'Portada principal con imagen de marca y llamada a la acción.',
        },
        {
          icon: undefined,
          text: 'Sección "Nosotros" con la historia y valores del negocio.',
        },
        {
          icon: undefined,
          text: 'Catálogo visual de productos con las imágenes que el cliente aporte.',
        },
        {
          icon: undefined,
          text: 'Páginas de términos y condiciones, y políticas de privacidad.',
        },
      ],
    },
    {
      kind: 'feature_group',
      title: 'Contacto y Redes',
      items: [
        {
          icon: 'users',
          text: 'Dirección, teléfono y correo electrónico visibles.',
        },
        {
          icon: undefined,
          text: 'Enlaces directos a WhatsApp y redes sociales.',
        },
        {
          icon: undefined,
          text: 'Diseño adaptado a celulares y computadoras.',
        },
      ],
    },
  ],
  paymentPlan: {
    columns: [
      { key: 'inicio', header: 'Al iniciar', basis: 'percent' },
      { key: 'entrega', header: 'Contra entrega', basis: 'percent' },
    ],
    rows: [
      {
        concept: 'Proyecto web',
        total: 0,
        cells: {
          inicio: { percent: 50, amount: null },
          entrega: { percent: 50, amount: null },
        },
      },
    ],
  },
};

const TEMPLATES: readonly QuoteTemplate[] = [WEB_PROJECT];

export function listQuoteTemplates(): QuoteTemplate[] {
  return TEMPLATES.map((template) => ({ ...template }));
}

export function getQuoteTemplate(id: string): QuoteTemplate | null {
  const found = TEMPLATES.find((template) => template.id === id);
  return found ? { ...found } : null;
}
