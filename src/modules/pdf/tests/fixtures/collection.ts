import type { CollectionData } from '@/modules/pdf/types/collection';

export const mockCollection: CollectionData = {
  // `issuer` es opcional: si no se incluye, DocumentLayout usa los datos
  // del emisor definidos en `pdf/config/issuer.ts` (placeholder genérico).
  //
  // Para sobreescribir algún campo puntualmente:
  // issuer: { phone: '+57 300 0000000' },

  invoice: {
    number: 1,
    date: '28-04-2026',
    city: 'Cali, Colombia',
    concept:
      'Desarrollo e implementación de sistema de inventarios y flujos de chatbot, incluyendo integración de APIs, configuración de servicios cloud y despliegue del entorno.',
  },

  client: {
    company: 'Vercel Demo SAS',
    name: 'Vercel Demo SAS',
    taxId: '900.123.456-8',
    address: 'Calle 123 # 45-67',
    email: 'facturacion@vercel-demo.example',
    contact: 'Juanito',
  },

  items: [
    {
      desc: 'Primer pago de proyecto',
      cant: 1,
      payment: 4_635_000,
      val: 8_385_000,
    },
  ],

  notes: [
    {
      text: 'La presente cuenta de cobro corresponde al inicio del proyecto de desarrollo de software asociado a la **COTIZACIÓN CT-016**, emitida el **7 de mayo de 2026** y válida hasta el **21 de mayo de 2026**, con un valor total contractual de **$8.385.000 COP** y una duración estimada de seis (6) semanas.',
    },
    {
      text: 'El valor del proyecto fue acordado en dos pagos equivalentes al 50% del valor total del desarrollo.',
    },
    {
      text: 'El saldo pendiente será cancelado conforme a los términos, alcance, entregables y condiciones comerciales establecidos en la cotización previamente mencionada.',
    },
    {
      text: 'La presente cuenta de cobro se encuentra vinculada jurídica y comercialmente a la cotización referenciada y constituye aceptación de las condiciones allí descritas.',
    },
    {
      text: 'El inicio del proyecto queda condicionado a la confirmación del pago correspondiente a la presente cuenta de cobro.',
    },
  ],
};
