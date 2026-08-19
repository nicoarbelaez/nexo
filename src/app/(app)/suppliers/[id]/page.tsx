import { Suspense } from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import { SupplierDetailView } from '@/modules/suppliers/components/supplier-detail/supplier-detail-view';

type SupplierDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function SupplierDetailPage({
  params,
}: SupplierDetailPageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <SupplierDetailView supplierId={id} />
    </Suspense>
  );
}
