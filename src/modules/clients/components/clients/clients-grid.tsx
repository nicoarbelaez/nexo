'use client';

import { ClientCardItem } from '@/modules/clients/components/clients/client-card-item';
import type { ClientDto } from '@/modules/clients/mappers/client-mapper';

type ClientsGridProps = {
  clients: ClientDto[];
};

export function ClientsGrid({ clients }: ClientsGridProps) {
  return (
    <ul className="grid list-none grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
      {clients.map((client) => (
        <li key={client.id}>
          <ClientCardItem client={client} />
        </li>
      ))}
    </ul>
  );
}
