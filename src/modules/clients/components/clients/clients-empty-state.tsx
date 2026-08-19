import { UsersIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { EntityEmptyState } from '@/shared/lists/entity/entity-empty-state';

type ClientsEmptyStateProps = {
  onCreate: () => void;
  filtered?: boolean;
};

export function ClientsEmptyState({
  onCreate,
  filtered = false,
}: ClientsEmptyStateProps) {
  return (
    <EntityEmptyState
      icon={UsersIcon}
      title="Aún no tienes clientes"
      description="Crea tu primer cliente para asociarlo a cotizaciones y cobros."
      filtered={filtered}
      action={
        <Button type="button" onClick={onCreate}>
          Crear cliente
        </Button>
      }
    />
  );
}
