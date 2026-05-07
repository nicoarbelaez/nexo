import type { QuoteData } from '@/pdf/schemas/quote';

export const mockQuote: QuoteData = {
  quote: {
    number: 16,
    date: '07-05-2026',
    validUntil: '21-05-2026',
    city: 'Cali, Colombia',
    concept:
      'A continuación, la cotización del sistema que se ajusta a las necesidades de **Danys Tortas** y **Punto de Oro**.',
  },

  client: {
    company: "PANADERIA Y PASTELERIA TORTAS DANY'S",
    name: 'ALEXANDER TRUJILLO CANDAMIL',
    taxId: '1.144.124.228-9',
    contact: 'Alexander Trujillo Candamil',
  },

  billingInfo: {
    title: 'Inversión inicial',
    note: 'La IA y el servicio de Google Maps pueden variar según el uso real. Estas diferencias se evidenciarán una vez el chatbot esté en funcionamiento.',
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
            concept:
              'Creditos/Tokens para uso de inteligencia artificial (chatbot)',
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
            concept: 'Servicio de Google Maps (cálculo de domicilios)',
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

  serviceWarranty: {
    title: 'Servicio y Garantía',
    items: [
      {
        icon: 'shield',
        text: 'Incluye **1 mes de garantía** posterior a la entrega final.',
      },
      {
        icon: 'tool',
        text: 'Durante ese mes se atienden correcciones sobre lo ya entregado.',
      },
      {
        icon: 'refresh-cw',
        text: 'Finalizada la garantía, se activa el mantenimiento mensual opcional de **$400.000**.',
      },
      {
        icon: 'alert-circle',
        text: 'Cambios de alcance o nuevas funcionalidades se cotizan por separado.',
      },
    ],
  },

  recurringCosts: [
    { concept: 'Mantenimiento posterior (Mensual)', value: 400_000 },
    { concept: 'IA + Maps (Mensual estimado)', value: 750_000 },
  ],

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
