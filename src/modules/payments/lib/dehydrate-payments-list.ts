import { headers } from 'next/headers';
import { dehydrate, type DehydratedState } from '@tanstack/react-query';

import { auth } from '@/modules/auth/services/auth';
import { loadPaymentsListSearchParams } from '@/modules/payments/lib/list-deeplink';
import { paymentsQueryKeys } from '@/modules/payments/lib/payments-api';
import { ListPaymentsQuerySchema } from '@/modules/payments/schemas/payment';
import { createPaymentService } from '@/modules/payments/services/create-payment-service';
import { makeQueryClient } from '@/shared/lib/query-client';

export async function dehydratePaymentsList(
  searchParams: Promise<Record<string, string | string[] | undefined>>,
): Promise<DehydratedState> {
  const queryClient = makeQueryClient();
  const apiQuery = await loadPaymentsListSearchParams(searchParams);
  const parsed = ListPaymentsQuerySchema.safeParse(apiQuery);
  if (!parsed.success) {
    return dehydrate(queryClient);
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.id) {
    return dehydrate(queryClient);
  }

  await queryClient.prefetchQuery({
    queryKey: paymentsQueryKeys.list(apiQuery),
    queryFn: () => createPaymentService().listPage(session.user.id, parsed.data),
  });

  return dehydrate(queryClient);
}
