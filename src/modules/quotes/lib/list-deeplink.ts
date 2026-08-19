import type { DocumentStatus } from '@/generated/prisma';
import { DOCUMENT_STATUS_LABELS } from '@/modules/documents/lib/status/document-status/document-status-labels';
import { DOCUMENT_SORT_FIELDS } from '@/modules/documents/schemas/document/document';
import {
  createListQueryParsers,
  createTabParser,
} from '@/shared/deeplink/parsers';
import { useDeepLinkStates } from '@/shared/deeplink/use-deep-link-state';
import { createLoader } from 'nuqs/server';

export type QuotesListTab = 'all' | DocumentStatus;

export function parseQuoteListStatus(value: string): DocumentStatus | undefined {
  if (value in DOCUMENT_STATUS_LABELS) return value as DocumentStatus;
  return undefined;
}

export function toQuotesListApiQuery<TQuery extends { status: string }>(
  tab: QuotesListTab,
  listQuery: TQuery,
): TQuery & { status: DocumentStatus | undefined } {
  const status =
    parseQuoteListStatus(listQuery.status) ??
    (tab === 'all' ? undefined : tab);
  return { ...listQuery, status };
}

export const QUOTES_LIST_TAB_VALUES = [
  'all',
  ...(Object.keys(DOCUMENT_STATUS_LABELS) as DocumentStatus[]),
] as const satisfies readonly QuotesListTab[];

export const quotesListDeepLinkParsers = {
  tab: createTabParser(QUOTES_LIST_TAB_VALUES, 'all'),
  ...createListQueryParsers(DOCUMENT_SORT_FIELDS, 'createdAt'),
};

export const loadQuotesListSearchParams = createLoader(
  quotesListDeepLinkParsers,
);

export function useQuotesListDeepLink() {
  return useDeepLinkStates(quotesListDeepLinkParsers);
}
