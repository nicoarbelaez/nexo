import { addDays, startOfDay } from 'date-fns';

export const CALENDAR_PRESETS = [
  { id: 'today', label: 'Hoy', days: 0 },
  { id: 'tomorrow', label: 'Mañana', days: 1 },
  { id: 'three-days', label: '3 días', days: 3 },
  { id: 'week', label: 'Semana', days: 7 },
  { id: 'two-weeks', label: '2 semanas', days: 14 },
] as const;

export type CalendarPresetId = (typeof CALENDAR_PRESETS)[number]['id'];

export function applyCalendarPreset(
  days: number,
  baseDate: Date = new Date(),
): Date {
  return addDays(startOfDay(baseDate), days);
}

export function isCalendarPresetEnabled(
  days: number,
  enabledPresetDays?: ReadonlyArray<number>,
): boolean {
  if (!enabledPresetDays) return true;
  return enabledPresetDays.includes(days);
}
