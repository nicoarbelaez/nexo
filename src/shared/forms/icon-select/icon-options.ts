/** Keys aligned with PDF CUSTOM_MAP in resolve-icon.tsx */
export const ICON_KEYS = [
  'alert-circle',
  'bot',
  'calendar',
  'check',
  'chevron-right',
  'corner-down-right',
  'globe',
  'info',
  'mail',
  'map-pin',
  'package',
  'panel-top',
  'phone',
  'refresh-cw',
  'scan-search',
  'shield',
  'store',
  'tool',
  'user',
  'wallet',
] as const;

export type IconKey = (typeof ICON_KEYS)[number];

const ICON_LABELS: Record<IconKey, string> = {
  'alert-circle': 'Alerta',
  bot: 'Bot',
  calendar: 'Calendario',
  check: 'Check',
  'chevron-right': 'Chevron',
  'corner-down-right': 'Esquina',
  globe: 'Globo',
  info: 'Info',
  mail: 'Correo',
  'map-pin': 'Ubicación',
  package: 'Paquete',
  'panel-top': 'Panel',
  phone: 'Teléfono',
  'refresh-cw': 'Actualizar',
  'scan-search': 'Escanear',
  shield: 'Escudo',
  store: 'Tienda',
  tool: 'Herramienta',
  user: 'Usuario',
  wallet: 'Billetera',
};

export const ICON_OPTIONS = ICON_KEYS.map((value) => ({
  value,
  label: ICON_LABELS[value],
}));

export function isIconKey(value: string): value is IconKey {
  return (ICON_KEYS as readonly string[]).includes(value);
}
