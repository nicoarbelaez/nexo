import { headers } from 'next/headers';
import { dehydrate, type DehydratedState } from '@tanstack/react-query';

import { auth } from '@/modules/auth/services/auth';
import { toClientsListApiQuery } from '@/modules/clients/lib/client-ui-helpers';
import { clientsQueryKeys } from '@/modules/clients/lib/clients-api';
import { loadClientsListSearchParams } from '@/modules/clients/lib/list-deeplink';
import { ListClientsQuerySchema } from '@/modules/clients/schemas/client';
import { createClientService } from '@/modules/clients/services/create-client-service';
import { makeQueryClient } from '@/shared/lib/query-client';

export async function dehydrateClientsList(
  searchParams: Promise<Record<string, string | string[] | undefined>>,
): Promise<DehydratedState> {
  const queryClient = makeQueryClient();
  const loaded = await loadClientsListSearchParams(searchParams);
  const { tab, ...listQuery } = loaded;
  const apiQuery = toClientsListApiQuery(tab, listQuery);
  const parsed = ListClientsQuerySchema.safeParse(apiQuery);
  if (!parsed.success) {
    return dehydrate(queryClient);
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.id) {
    return dehydrate(queryClient);
  }

  await queryClient.prefetchQuery({
    queryKey: clientsQueryKeys.list(apiQuery),
    queryFn: () => createClientService().listPage(session.user.id, parsed.data),
  });

  return dehydrate(queryClient);
}
