import { TruckIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { EntityEmptyState } from '@/shared/lists/entity/entity-empty-state';

type SuppliersEmptyStateProps = {
  onCreate: () => void;
  filtered?: boolean;
};

export function SuppliersEmptyState({
  onCreate,
  filtered = false,
}: SuppliersEmptyStateProps) {
  return (
    <EntityEmptyState
      icon={TruckIcon}
      title="Aún no tienes proveedores"
      description="Crea tu primer proveedor para registrar pagos salientes."
      filtered={filtered}
      action={
        <Button type="button" onClick={onCreate}>
          Crear proveedor
        </Button>
      }
    />
  );
}
