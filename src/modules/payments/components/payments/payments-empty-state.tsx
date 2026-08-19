import { WalletIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { EntityEmptyState } from '@/shared/lists/entity/entity-empty-state';

type PaymentsEmptyStateProps = {
  onCreate: () => void;
  filtered?: boolean;
};

export function PaymentsEmptyState({ onCreate, filtered = false }: PaymentsEmptyStateProps) {
  return (
    <EntityEmptyState
      icon={WalletIcon}
      title="Aún no tienes pagos"
      description="Registra tu primer pago entrante o saliente."
      filtered={filtered}
      action={
        <Button type="button" onClick={onCreate}>
          Registrar pago
        </Button>
      }
    />
  );
}
