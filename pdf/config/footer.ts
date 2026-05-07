import type { Issuer } from '@/pdf/schemas/shared';
import { defaultIssuer } from '@/pdf/config/issuer';

export function getQuoteFooterItems(issuer: Issuer = defaultIssuer): string[] {
  const phone = issuer.phone.replace(/\s+/g, '');
  return [
    'Los descuentos aplican por el primer año.',
    `Para garantizar la aplicación de tu pago, por favor envía el soporte al correo [${issuer.email}](mailto:${issuer.email}) o WhatsApp [${issuer.phone}](https://wa.me/${phone.replace('+', '')}).`,
  ];
}
