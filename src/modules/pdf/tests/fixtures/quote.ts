import type { QuoteData } from '@/modules/pdf/types/quote';

export const mockQuote: QuoteData = {
  quote: {
    number: 20,
    date: '23-06-2026',
    validUntil: '07-07-2026',
    city: 'Cali, Colombia',
    concept:
      'Propuesta para la creación de la página web de **Acme**.',
  },

  client: {
    company: 'Acme Corp',
    name: 'Acme Corp',
    taxId: '900.123.456-8',
    address: 'Calle 123 # 45-67',
    email: 'contacto@acme.example',
    contact: 'Juanito',
  },

  billingInfo: {
    title: 'Inversión del proyecto',
    items: [
      {
        concept: 'Diseño y desarrollo de página web para Acme',
        cant: 1,
        unitPrice: 1_200_000,
      },
    ],
  },

  paymentProjection: {
    title: 'Plan de pagos',
    columns: [
      { key: 'inicio', header: 'Al iniciar' },
      { key: 'entrega', header: 'Contra entrega' },
      { key: 'total', header: 'Total' },
    ],
    rows: [
      {
        concept: 'Pago por diseño y desarrollo de la página web',
        values: { inicio: 600_000, entrega: 600_000, total: 1_200_000 },
      },
    ],
  },

  serviceWarranty: {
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

  features: [
    {
      title: 'Diseño y Contenido',
      icon: 'layout',
      items: [
        'Portada principal con imagen de marca y llamada a la acción.',
        'Sección "Nosotros" con la historia y valores de Acme.',
        'Catálogo visual de productos con las imágenes que el cliente aporte.',
        'Páginas de términos y condiciones, y políticas de privacidad.',
      ],
    },
    {
      title: 'Contacto y Redes',
      icon: 'users',
      items: [
        'Dirección, teléfono y correo electrónico visibles.',
        'Enlaces directos a WhatsApp, Rappi y Didi.',
        'Botones de redes sociales para fácil acceso.',
        'Diseño adaptado a celulares y computadoras.',
      ],
    },
    {
      title: 'Visibilidad en Internet',
      icon: 'trending-up',
      items: [
        'Configuración para que Google encuentre y muestre la página.',
        'Vista previa atractiva al compartir en redes sociales.',
        'Imágenes optimizadas para carga rápida.',
        'Estructura clara para que los buscadores entiendan el contenido.',
      ],
    },
  ],
};
