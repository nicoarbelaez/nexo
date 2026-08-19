'use client';

import { SupplierCardItem } from '@/modules/suppliers/components/suppliers/supplier-card-item';
import type { SupplierDto } from '@/modules/suppliers/mappers/supplier-mapper';

type SuppliersGridProps = {
  suppliers: SupplierDto[];
};

export function SuppliersGrid({ suppliers }: SuppliersGridProps) {
  return (
    <ul className="grid list-none grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
      {suppliers.map((supplier) => (
        <li key={supplier.id}>
          <SupplierCardItem supplier={supplier} />
        </li>
      ))}
    </ul>
  );
}
