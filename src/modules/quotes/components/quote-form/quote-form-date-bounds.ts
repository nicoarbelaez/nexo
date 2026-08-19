import { addDays, addYears, differenceInDays, format, parseISO } from 'date-fns';

import { MAX_VALIDITY_YEARS, MIN_ISSUE_DATE_ISO } from '@/modules/documents/schemas/document/document';

export { MIN_ISSUE_DATE_ISO };

export const VALID_UNTIL_PRESET_DAYS = [1, 3, 7, 14] as const;

export function parseIsoDate(value: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const parsed = parseISO(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export function maxIssueDateIso(today: Date = new Date()): string {
  return format(today, 'yyyy-MM-dd');
}

export function minValidUntilIso(issueDate: string): string | undefined {
  const parsed = parseIsoDate(issueDate);
  if (!parsed) return undefined;
  return format(addDays(parsed, 1), 'yyyy-MM-dd');
}

export function maxValidUntilIso(issueDate: string): string | undefined {
  const parsed = parseIsoDate(issueDate);
  if (!parsed) return undefined;
  return format(addYears(parsed, MAX_VALIDITY_YEARS), 'yyyy-MM-dd');
}

export function validityDayCount(
  issueDate: string,
  validUntil: string,
): number | undefined {
  const issue = parseIsoDate(issueDate);
  const until = parseIsoDate(validUntil);
  if (!issue || !until) return undefined;
  return differenceInDays(until, issue);
}

export function formatValidityDayCount(days: number): string {
  return days === 1 ? '1 día' : `${days} días`;
}
