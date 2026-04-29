import { format, parse } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Convierte una fecha en formato dd-MM-yyyy a un string legible en español.
 * Ejemplo: "28-04-2026" -> "28 de abril, 2026"
 *
 * @param dateStr Fecha en formato dd-MM-yyyy
 * @returns Fecha formateada en texto largo
 */
export function formatLongDate(dateStr: string): string {
  // Se asume que el input ya fue validado por Zod
  const parsed = parse(dateStr, 'dd-MM-yyyy', new Date());
  return format(parsed, "d 'de' MMMM, yyyy", { locale: es });
}
