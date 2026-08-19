import type { ClientsListTab } from '@/modules/clients/lib/client-ui-helpers';
import { CLIENT_SORT_FIELDS } from '@/modules/clients/schemas/client';
import {
  createListQueryParsers,
  createTabParser,
} from '@/shared/deeplink/parsers';
import { useDeepLinkStates } from '@/shared/deeplink/use-deep-link-state';
import { createLoader } from 'nuqs/server';

export const CLIENTS_LIST_TAB_VALUES = [
  'active',
  'archived',
  'all',
] as const satisfies readonly ClientsListTab[];

export const clientsListDeepLinkParsers = {
  tab: createTabParser(CLIENTS_LIST_TAB_VALUES, 'active'),
  ...createListQueryParsers(CLIENT_SORT_FIELDS, 'createdAt'),
};

export const loadClientsListSearchParams = createLoader(
  clientsListDeepLinkParsers,
);

export function useClientsListDeepLink() {
  return useDeepLinkStates(clientsListDeepLinkParsers);
}
