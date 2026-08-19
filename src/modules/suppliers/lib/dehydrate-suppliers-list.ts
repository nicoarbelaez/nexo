import { headers } from 'next/headers';
import { dehydrate, type DehydratedState } from '@tanstack/react-query';

import { auth } from '@/modules/auth/services/auth';
import { loadSuppliersListSearchParams } from '@/modules/suppliers/lib/list-deeplink';
import { suppliersQueryKeys } from '@/modules/suppliers/lib/suppliers-api';
import { ListSuppliersQuerySchema } from '@/modules/suppliers/schemas/supplier';
import { createSupplierService } from '@/modules/suppliers/services/create-supplier-service';
import { makeQueryClient } from '@/shared/lib/query-client';

export async function dehydrateSuppliersList(
  searchParams: Promise<Record<string, string | string[] | undefined>>,
): Promise<DehydratedState> {
  const queryClient = makeQueryClient();
  const apiQuery = await loadSuppliersListSearchParams(searchParams);
  const parsed = ListSuppliersQuerySchema.safeParse(apiQuery);
  if (!parsed.success) {
    return dehydrate(queryClient);
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.id) {
    return dehydrate(queryClient);
  }

  await queryClient.prefetchQuery({
    queryKey: suppliersQueryKeys.list(apiQuery),
    queryFn: () => createSupplierService().listPage(session.user.id, parsed.data),
  });

  return dehydrate(queryClient);
}
