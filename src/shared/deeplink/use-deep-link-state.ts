'use client';

import { useQueryStates, type ParserMap } from 'nuqs';

import { DEEP_LINK_WRITE_OPTIONS } from '@/shared/deeplink/parsers';

/**
 * Typed URL state for a view. Pass a parser map so tabs, sheets and dialogs
 * can share one query string without clobbering each other.
 */
export function useDeepLinkStates<Parsers extends ParserMap>(parsers: Parsers) {
  return useQueryStates(parsers, DEEP_LINK_WRITE_OPTIONS);
}
