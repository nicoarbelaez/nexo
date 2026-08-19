import type { ClientDto } from '@/modules/clients/mappers/client-mapper';

export type ClientsListTab = 'active' | 'archived' | 'all';

export function statusToApiQuery(
  tab: ClientsListTab,
): 'active' | 'archived' | undefined {
  if (tab === 'all') return undefined;
  return tab;
}

export function parseClientListStatus(
  value: string,
): 'prospect' | 'active' | 'archived' | undefined {
  if (value === 'prospect' || value === 'active' || value === 'archived') {
    return value;
  }
  return undefined;
}

/** URL/nuqs state → the object used as the TanStack Query list key. */
export function toClientsListApiQuery<TQuery extends { status: string }>(
  tab: ClientsListTab,
  listQuery: TQuery,
): TQuery & { status: 'prospect' | 'active' | 'archived' | undefined } {
  const status =
    parseClientListStatus(listQuery.status) ?? statusToApiQuery(tab);
  return { ...listQuery, status: status || undefined };
}

export function clientStatusLabel(status: ClientDto['status']): string {
  switch (status) {
    case 'prospect':
      return 'Prospecto';
    case 'active':
      return 'Activo';
    case 'archived':
      return 'Archivado';
    default:
      return status;
  }
}

export function clientStatusBadgeVariant(
  status: ClientDto['status'],
): 'default' | 'secondary' | 'outline' {
  switch (status) {
    case 'active':
      return 'default';
    case 'prospect':
      return 'secondary';
    case 'archived':
      return 'outline';
    default:
      return 'secondary';
  }
}

export function clientInitials(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toUpperCase();
  }
  return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase();
}
