import { headers } from 'next/headers';
import { dehydrate, type DehydratedState } from '@tanstack/react-query';

import { auth } from '@/modules/auth/services/auth';
import {
  loadQuotesListSearchParams,
  toQuotesListApiQuery,
} from '@/modules/quotes/lib/list-deeplink';
import { quotesQueryKeys } from '@/modules/quotes/lib/quotes-api';
import { ListQuotesQuerySchema } from '@/modules/quotes/schemas/quote';
import { createQuoteService } from '@/modules/quotes/services/create-quote-service';
import { makeQueryClient } from '@/shared/lib/query-client';

export async function dehydrateQuotesList(
  searchParams: Promise<Record<string, string | string[] | undefined>>,
): Promise<DehydratedState> {
  const queryClient = makeQueryClient();
  const loaded = await loadQuotesListSearchParams(searchParams);
  const { tab, ...listQuery } = loaded;
  const apiQuery = toQuotesListApiQuery(tab, listQuery);
  const parsed = ListQuotesQuerySchema.safeParse(apiQuery);
  if (!parsed.success) {
    return dehydrate(queryClient);
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.id) {
    return dehydrate(queryClient);
  }

  await queryClient.prefetchQuery({
    queryKey: quotesQueryKeys.list(apiQuery),
    queryFn: () => createQuoteService().listPage(session.user.id, parsed.data),
  });

  return dehydrate(queryClient);
}
