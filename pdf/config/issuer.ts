import { z } from 'zod';
import { IssuerSchema } from '@/pdf/schemas/collection';
import { getAssetDataUrl } from '@/pdf/assets';

/**
 * Datos del emisor (proveedor fijo del sistema).
 * Validados con Zod en tiempo de ejecución para garantizar integridad.
 */
const DEFAULT_ISSUER_RAW = {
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
} as const;

// Valida en tiempo de ejecución. Si los datos están mal, falla rápido y claro.
export const defaultIssuer = IssuerSchema.parse(DEFAULT_ISSUER_RAW);

/**
 * Override parcial del emisor. Permite sobreescribir solo los campos necesarios
 * manteniendo el resto de la configuración por defecto.
 */
export function resolveIssuer(
  override?: Partial<z.infer<typeof IssuerSchema>>,
): z.infer<typeof IssuerSchema> {
  if (!override) return defaultIssuer;
  return IssuerSchema.parse({ ...defaultIssuer, ...override });
}

/**
 * URL del logo del emisor, lista para usar en componentes PDF.
 */
export function getIssuerLogoUrl(): string {
  return getAssetDataUrl('public/pdf/logo.svg');
}
