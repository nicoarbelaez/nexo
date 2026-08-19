export const PAYMENT_DIRECTION_OPTIONS = [
  { value: 'inbound', label: 'Entrante (de un cliente)' },
  { value: 'outbound', label: 'Saliente (a un proveedor)' },
] as const;

export const PAYMENT_METHOD_OPTIONS = [
  { value: 'cash', label: 'Efectivo' },
  { value: 'bank_transfer', label: 'Transferencia' },
  { value: 'card', label: 'Tarjeta' },
  { value: 'check', label: 'Cheque' },
  { value: 'other', label: 'Otro' },
] as const;

export const PAYMENT_NOTES_MAX_CHARS = 5000;
