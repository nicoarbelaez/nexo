import type { SupplierDto } from '@/modules/suppliers/mappers/supplier-mapper';
import type {
  CreateSupplierInput,
  ListSuppliersQuery,
  UpdateSupplierInput,
} from '@/modules/suppliers/schemas/supplier';
import { buildListSearchParams } from '@/shared/api/build-list-search-params';
import { parseJson } from '@/shared/api/parse-json';
import type { PaginatedResult } from '@/shared/pagination/pagination-result';

export const suppliersQueryKeys = {
  all: ['suppliers'] as const,
  list: (query: Partial<ListSuppliersQuery> = {}) =>
    ['suppliers', 'list', query] as const,
  detail: (id: string) => ['suppliers', 'detail', id] as const,
};

export async function fetchSuppliers(
  query: Partial<ListSuppliersQuery> = {},
): Promise<PaginatedResult<SupplierDto>> {
  const params = buildListSearchParams(query);
  const qs = params.toString();
  const response = await fetch(`/api/suppliers${qs ? `?${qs}` : ''}`);
  return parseJson<PaginatedResult<SupplierDto>>(response);
}

export async function fetchSupplier(id: string): Promise<SupplierDto> {
  const response = await fetch(`/api/suppliers/${id}`);
  const data = await parseJson<{ supplier: SupplierDto }>(response);
  return data.supplier;
}

export async function createSupplierApi(
  input: CreateSupplierInput,
): Promise<SupplierDto> {
  const response = await fetch('/api/suppliers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ supplier: SupplierDto }>(response);
  return data.supplier;
}

export async function updateSupplierApi(
  id: string,
  input: UpdateSupplierInput,
): Promise<SupplierDto> {
  const response = await fetch(`/api/suppliers/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ supplier: SupplierDto }>(response);
  return data.supplier;
}

export async function softDeleteSupplierApi(id: string): Promise<SupplierDto> {
  const response = await fetch(`/api/suppliers/${id}`, { method: 'DELETE' });
  const data = await parseJson<{ supplier: SupplierDto }>(response);
  return data.supplier;
}
