import type { Issuer } from '@/modules/pdf/types/shared';

export function getQuoteFooterItems(issuer: Issuer): string[] {
  const phone = issuer.phone.replace(/\s+/g, '');
  return [
    'Los descuentos aplican por el primer año.',
    `Para garantizar la aplicación de tu pago, por favor envía el soporte al correo [${issuer.email}](mailto:${issuer.email}) o WhatsApp [${issuer.phone}](https://wa.me/${phone.replace('+', '')}).`,
  ];
}
