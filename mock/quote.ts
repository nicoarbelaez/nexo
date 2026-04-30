import type { QuoteData } from '@/pdf/schemas/quote';

export const mockQuote: QuoteData = {
  quote: {
    number: 1,
    date: '29-04-2026',
    validUntil: '29-05-2026',
    city: 'Cali, Colombia',
    concept:
      'A continuación, la cotización del sistema que se ajusta a las necesidades de **Danys Tortas** y **Punto de Oro**, con un desarrollo orientado a automatización comercial, control de inventario e integración con inteligencia artificial.',
  },

  client: {
    company: "PANADERIA Y PASTELERIA TORTAS DANY'S",
    name: 'ALEXANDER TRUJILLO CANDAMIL',
    taxId: '1.144.124.228-9',
    contact: 'Alexander Trujillo Candamil',
  },

  billingInfo: {
    title: 'Inversión inicial',
    note: 'La IA y el servicio de mapas pueden variar según el uso real. Estas diferencias se evidenciarán una vez el chatbot esté en funcionamiento.',
    items: [
      {
        concept: 'Desarrollo del sistema y puesta en funcionamiento',
        cant: 1,
        unitPrice: 6_000_000,
      },
      {
        concept: 'Costos iniciales de operación',
        subItems: [
          {
            concept: 'Uso de inteligencia artificial (chatbot)',
            cant: 1,
            unitPrice: 815_000,
            total: 815_000,
          },
          {
            concept: 'Servidor y alojamiento del sistema',
            cant: 1,
            unitPrice: 1_470_000,
            total: 1_470_000,
          },
          {
            concept: 'Servicio de mapas (cálculo de domicilios)',
            cant: 1,
            unitPrice: 100_000,
            total: 100_000,
          },
        ],
      },
    ],
  },

  paymentProjection: {
    title: 'Plan de pagos',
    columns: [
      { key: 'mes1', header: 'Primer mes' },
      { key: 'mes2', header: 'Segundo mes' },
      { key: 'total', header: 'Total' },
    ],
    rows: [
      {
        concept: 'Pago por desarrollo del sistema',
        values: { mes1: 3_000_000, mes2: 3_000_000, total: 6_000_000 },
      },
      {
        concept: 'Costos de operación y servicios',
        values: { mes1: 1_635_000, mes2: 750_000, total: 2_385_000 },
      },
    ],
  },

  features: [
    {
      title: 'Chatbot IA',
      icon: 'bot',
      items: [
        'Atención automática por chat.',
        'Consulta de productos de vitrina.',
        'Cotización de domicilios.',
        'Inicio de ventas.',
        'Captura datos pasteles personalizados.',
        'Lectura de imágenes y audios.',
        'Derivación a asesor humano.',
      ],
    },
    {
      title: 'Inventario',
      icon: 'package',
      items: [
        'Registro, edición y consulta.',
        'Aumento y descuento de cantidades.',
        'Historial de movimientos.',
        'Roles y permisos por perfil.',
        'Integración directa con la IA.',
        'Operación segregada por sucursal.',
      ],
    },
    {
      title: 'Multi-Sucursal',
      icon: 'store',
      items: [
        'Configuración para operar en **Danys Tortas** y **Punto de Oro**.',
        'Separación o consolidación de datos según estructura acordada.',
        'Soporte simultáneo para múltiples mensajes.',
      ],
    },
  ],
};
