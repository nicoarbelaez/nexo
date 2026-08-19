import { SUPPLIER_SORT_FIELDS } from '@/modules/suppliers/schemas/supplier';
import { createListQueryParsers } from '@/shared/deeplink/parsers';
import { useDeepLinkStates } from '@/shared/deeplink/use-deep-link-state';
import { createLoader } from 'nuqs/server';

/** No status tabs for suppliers (design: supplier field list has no status). */
export const suppliersListDeepLinkParsers = createListQueryParsers(
  SUPPLIER_SORT_FIELDS,
  'createdAt',
);

export const loadSuppliersListSearchParams = createLoader(
  suppliersListDeepLinkParsers,
);

export function useSuppliersListDeepLink() {
  return useDeepLinkStates(suppliersListDeepLinkParsers);
}
