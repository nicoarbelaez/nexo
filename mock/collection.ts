import type { CollectionData } from '@/pdf/schemas/collection';

export const mockCollection: CollectionData = {
  issuer: {
    name: 'Nicolas Arbelaez Tapias',
    document: 'C.C. 1107840352',
    address: 'Carrera 6A #71D-25, Cali',
    phone: '+57 322 6784229',
    email: 'arbelaeznicolas636@gmail.com',
    position: 'Full Stack Developer & Integraciones',
    website: 'https://arbelaeznicolas.dev',
    signature: {
      imageUrl: '/pdf/firma.png',
      note: 'No obligado a facturar electrónicamente (Art. 616-1 ET).',
    },
  },

  invoice: {
    number: 'CC-001',
    date: '27 de Abril, 2026',
    city: 'Cali, Colombia',
    concept:
      'Desarrollo e implementación de sistema de inventarios y flujos de chatbot, incluyendo integración de APIs, configuración de servicios cloud y despliegue del entorno.',
  },

  client: {
    company: "PANADERIA Y PASTELERIA TORTAS DANY'S",
    name: 'ALEXANDER TRUJILLO CANDAMIL',
    taxId: '1.144.124.228-9',
    address: 'Calle 13 # 47A - 04',
    email: 'luza0203@hotmail.com',
    contact: 'Alexander Trujillo Candamil',
  },

  items: [
    {
      desc: 'Desarrollo de Software - Fase 1',
      cant: '20%',
      payment: 1_200_000,
      val: 6_000_000,
    },
    {
      desc: 'Infraestructura tecnológica del proyecto',
      cant: '',
      subItems: [
        {
          desc: 'Infraestructura cloud / hosting',
          cant: 'x1',
          val: 1_470_000,
          payment: 1_470_000,
        },
        {
          desc: 'Procesamiento de IA (Tokens)',
          cant: 'x1',
          payment: 115_000,
          val: 815_000,
        },
        {
          desc: 'Integración API Maps',
          cant: 'x1',
          val: 100_000,
          payment: 50_000,
        },
      ],
    },
  ],

  notes: [
    {
      text: 'La presente cuenta de cobro corresponde al inicio del proyecto de desarrollo de software, con un valor total de $8.385.000 COP y una duración estimada de seis (6) semanas.',
    },
    {
      text: 'El valor del desarrollo fue definido en dos pagos equivalentes al 50% cada uno. Como ajuste al acuerdo inicial, el primer pago se distribuye en 20% del desarrollo junto con los costos de infraestructura necesarios para iniciar, y el 30% restante se realizará en la semana siguiente.',
    },
    {
      text: 'El 50% restante del desarrollo será cancelado contra la entrega final del proyecto, junto con los costos adicionales de infraestructura correspondientes a la fase final.',
    },
    {
      text: 'El inicio del proyecto queda condicionado a la confirmación del primer pago.',
    },
  ],
};
