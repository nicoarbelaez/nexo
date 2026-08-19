import { Suspense } from 'react';

import { ClientDetailView } from '@/modules/clients/components/client-detail/client-detail-view';
import { Skeleton } from '@/components/ui/skeleton';

type ClientDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ClientDetailPage({
  params,
}: ClientDetailPageProps) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-96 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <ClientDetailView clientId={id} />
    </Suspense>
  );
}
