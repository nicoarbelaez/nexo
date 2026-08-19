import type { ClientDto } from '@/modules/clients/mappers/client-mapper';
import type {
  CreateClientInput,
  ListClientsQuery,
  UpdateClientInput,
} from '@/modules/clients/schemas/client';
import { buildListSearchParams } from '@/shared/api/build-list-search-params';
import { parseJson } from '@/shared/api/parse-json';
import type { PaginatedResult } from '@/shared/pagination/pagination-result';

export const clientsQueryKeys = {
  all: ['clients'] as const,
  list: (query: Partial<ListClientsQuery> = {}) =>
    ['clients', 'list', query] as const,
  detail: (id: string) => ['clients', 'detail', id] as const,
};

export async function fetchClients(
  query: Partial<ListClientsQuery> = {},
): Promise<PaginatedResult<ClientDto>> {
  const params = buildListSearchParams(query);
  const qs = params.toString();
  const response = await fetch(`/api/clients${qs ? `?${qs}` : ''}`);
  return parseJson<PaginatedResult<ClientDto>>(response);
}

export async function fetchClient(id: string): Promise<ClientDto> {
  const response = await fetch(`/api/clients/${id}`);
  const data = await parseJson<{ client: ClientDto }>(response);
  return data.client;
}

export async function createClientApi(
  input: CreateClientInput,
): Promise<ClientDto> {
  const response = await fetch('/api/clients', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ client: ClientDto }>(response);
  return data.client;
}

export async function updateClientApi(
  id: string,
  input: UpdateClientInput,
): Promise<ClientDto> {
  const response = await fetch(`/api/clients/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ client: ClientDto }>(response);
  return data.client;
}

export async function softDeleteClientApi(id: string): Promise<ClientDto> {
  const response = await fetch(`/api/clients/${id}`, { method: 'DELETE' });
  const data = await parseJson<{ client: ClientDto }>(response);
  return data.client;
}

export async function uploadClientLogoApi(
  id: string,
  file: File,
): Promise<ClientDto> {
  const form = new FormData();
  form.set('file', file);
  const response = await fetch(`/api/clients/${id}/logo`, {
    method: 'POST',
    body: form,
  });
  const data = await parseJson<{ client: ClientDto }>(response);
  return data.client;
}
