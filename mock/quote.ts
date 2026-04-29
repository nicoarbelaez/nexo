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
