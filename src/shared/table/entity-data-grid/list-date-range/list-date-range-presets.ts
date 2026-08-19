import {
  endOfMonth,
  endOfYear,
  isEqual,
  startOfDay,
  startOfMonth,
  startOfYear,
  subDays,
  subMonths,
  subYears,
} from 'date-fns';
import type { DateRange } from 'react-day-picker';

export const LIST_DATE_RANGE_PRESETS = [
  { id: 'today', label: 'Hoy' },
  { id: 'yesterday', label: 'Ayer' },
  { id: 'last7', label: 'Últimos 7 días' },
  { id: 'last30', label: 'Últimos 30 días' },
  { id: 'month', label: 'Mes hasta hoy' },
  { id: 'lastMonth', label: 'Mes pasado' },
  { id: 'year', label: 'Año hasta hoy' },
  { id: 'lastYear', label: 'Año pasado' },
] as const;

export type ListDateRangePresetId = (typeof LIST_DATE_RANGE_PRESETS)[number]['id'];

export function presetRange(id: ListDateRangePresetId, today = new Date()): DateRange {
  switch (id) {
    case 'today':
      return { from: today, to: today };
    case 'yesterday': {
      const day = subDays(today, 1);
      return { from: day, to: day };
    }
    case 'last7':
      return { from: subDays(today, 6), to: today };
    case 'last30':
      return { from: subDays(today, 29), to: today };
    case 'month':
      return { from: startOfMonth(today), to: today };
    case 'lastMonth': {
      const month = subMonths(today, 1);
      return { from: startOfMonth(month), to: endOfMonth(month) };
    }
    case 'year':
      return { from: startOfYear(today), to: today };
    case 'lastYear': {
      const year = subYears(today, 1);
      return { from: startOfYear(year), to: endOfYear(year) };
    }
  }
}

export function matchingPresetId(
  range: DateRange | undefined,
  today = new Date(),
): ListDateRangePresetId | null {
  if (!range?.from || !range.to) return null;
  for (const preset of LIST_DATE_RANGE_PRESETS) {
    const next = presetRange(preset.id, today);
    if (
      next.from &&
      next.to &&
      isEqual(startOfDay(next.from), startOfDay(range.from)) &&
      isEqual(startOfDay(next.to), startOfDay(range.to))
    ) {
      return preset.id;
    }
  }
  return null;
}
