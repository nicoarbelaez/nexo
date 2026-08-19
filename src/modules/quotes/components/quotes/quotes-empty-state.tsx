import Link from 'next/link';
import { FileTextIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { EntityEmptyState } from '@/shared/lists/entity/entity-empty-state';
import { buttonLinkProps } from '@/shared/ui/button-link-props';

type QuotesEmptyStateProps = {
  filtered?: boolean;
};

export function QuotesEmptyState({ filtered = false }: QuotesEmptyStateProps) {
  return (
    <EntityEmptyState
      icon={FileTextIcon}
      title="Aún no tienes cotizaciones"
      description="Crea tu primera cotización para enviarla a un cliente."
      filtered={filtered}
      action={
        <Button
          type="button"
          {...buttonLinkProps}
          render={<Link href="/quotes/new" />}
        >
          Crear cotización
        </Button>
      }
    />
  );
}
