import type { DocumentListDto } from '@/modules/documents/mappers/document-list/document-list-mapper';
import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';
import type {
  CreateQuoteInput,
  ListQuotesQuery,
  UpdateQuoteInput,
} from '@/modules/quotes/schemas/quote';
import { buildListSearchParams } from '@/shared/api/build-list-search-params';
import { parseJson } from '@/shared/api/parse-json';
import type { PaginatedResult } from '@/shared/pagination/pagination-result';

export const quotesQueryKeys = {
  all: ['quotes'] as const,
  list: (query: Partial<ListQuotesQuery> = {}) =>
    ['quotes', 'list', query] as const,
  detail: (id: string) => ['quotes', 'detail', id] as const,
};

export async function fetchQuotes(
  query: Partial<ListQuotesQuery> = {},
): Promise<PaginatedResult<DocumentListDto>> {
  const params = buildListSearchParams(query);
  const qs = params.toString();
  const response = await fetch(`/api/quotes${qs ? `?${qs}` : ''}`);
  return parseJson<PaginatedResult<DocumentListDto>>(response);
}

export async function fetchQuote(id: string): Promise<DocumentDto> {
  const response = await fetch(`/api/quotes/${id}`);
  const data = await parseJson<{ quote: DocumentDto }>(response);
  return data.quote;
}

export async function createQuoteApi(
  input: CreateQuoteInput,
): Promise<DocumentDto> {
  const response = await fetch('/api/quotes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ quote: DocumentDto }>(response);
  return data.quote;
}

export async function updateQuoteApi(
  id: string,
  input: UpdateQuoteInput,
): Promise<DocumentDto> {
  const response = await fetch(`/api/quotes/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ quote: DocumentDto }>(response);
  return data.quote;
}

export async function softDeleteQuoteApi(id: string): Promise<DocumentDto> {
  const response = await fetch(`/api/quotes/${id}`, { method: 'DELETE' });
  const data = await parseJson<{ quote: DocumentDto }>(response);
  return data.quote;
}

export async function transitionQuoteStatusApi(
  id: string,
  status: DocumentDto['status'],
): Promise<DocumentDto> {
  const response = await fetch(`/api/quotes/${id}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  const data = await parseJson<{ quote: DocumentDto }>(response);
  return data.quote;
}

export async function duplicateQuoteApi(id: string): Promise<DocumentDto> {
  const response = await fetch(`/api/quotes/${id}/duplicate`, {
    method: 'POST',
  });
  const data = await parseJson<{ quote: DocumentDto }>(response);
  return data.quote;
}

export async function createQuoteVersionApi(id: string): Promise<DocumentDto> {
  const response = await fetch(`/api/quotes/${id}/version`, { method: 'POST' });
  const data = await parseJson<{ quote: DocumentDto }>(response);
  return data.quote;
}

export async function restoreQuoteApi(id: string): Promise<DocumentDto> {
  const response = await fetch(`/api/quotes/${id}/restore`, { method: 'POST' });
  const data = await parseJson<{ quote: DocumentDto }>(response);
  return data.quote;
}

export async function applyQuoteTemplateApi(
  id: string,
  templateId: string,
): Promise<DocumentDto> {
  const response = await fetch(`/api/quotes/${id}/apply-template`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ templateId }),
  });
  const data = await parseJson<{ quote: DocumentDto }>(response);
  return data.quote;
}
