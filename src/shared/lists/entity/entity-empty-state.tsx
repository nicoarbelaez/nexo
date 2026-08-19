import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';

type EntityEmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  filtered?: boolean;
  filteredTitle?: string;
  filteredDescription?: string;
  action?: ReactNode;
};

export function EntityEmptyState({
  icon: Icon,
  title,
  description,
  filtered = false,
  filteredTitle = 'Sin resultados',
  filteredDescription = 'Prueba otro término de búsqueda o cambia el filtro de estado.',
  action,
}: EntityEmptyStateProps) {
  return (
    <Empty className="border-border bg-card border border-dashed py-12">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon aria-hidden />
        </EmptyMedia>
        <EmptyTitle>{filtered ? filteredTitle : title}</EmptyTitle>
        <EmptyDescription>{filtered ? filteredDescription : description}</EmptyDescription>
      </EmptyHeader>
      {!filtered && action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  );
}
