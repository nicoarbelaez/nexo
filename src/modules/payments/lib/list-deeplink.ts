import { PAYMENT_SORT_FIELDS } from '@/modules/payments/schemas/payment';
import { createListQueryParsers } from '@/shared/deeplink/parsers';
import { useDeepLinkStates } from '@/shared/deeplink/use-deep-link-state';
import { createLoader } from 'nuqs/server';

/** No status tabs for payments — direction is a filter chip, not a tab. */
export const paymentsListDeepLinkParsers = createListQueryParsers(
  PAYMENT_SORT_FIELDS,
  'paidAt',
);

export const loadPaymentsListSearchParams = createLoader(
  paymentsListDeepLinkParsers,
);

export function usePaymentsListDeepLink() {
  return useDeepLinkStates(paymentsListDeepLinkParsers);
}
