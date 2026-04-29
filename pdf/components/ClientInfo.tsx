import { MapPin, Mail } from '@/pdf/components/icons';
import type { Client } from '@/pdf/schemas/shared';
import { cn } from '@/lib/utils';

type Props = {
  client: Client;
  showContactInfo?: boolean;
  className?: string;
};

export function ClientInfo({
  client,
  showContactInfo = true,
  className = '',
}: Props) {
  const hasContactData = client.address || client.email;

  const shouldShowContact = showContactInfo && hasContactData;

  return (
    <div
      className={cn(
        className,
        'self-start border-l-4 border-blue-600 py-2 pl-6',
      )}
    >
      <h3 className="mb-3 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
        Dirigido a:
      </h3>

      <p className="mb-0.5 leading-tight font-extrabold text-blue-600 uppercase">
        {client.company}
      </p>

      <p className="mb-1 text-sm font-semibold text-slate-700">{client.name}</p>

      <p className="text-xs font-medium text-slate-500">NIT: {client.taxId}</p>

      {shouldShowContact && (
        <div className="mt-3 space-y-1 text-xs text-slate-500">
          {client.address && (
            <p className="flex items-center gap-2">
              <MapPin size={14} className="shrink-0 text-slate-300" />
              <span>{client.address}</span>
            </p>
          )}

          {client.email && (
            <p className="flex items-center gap-2">
              <Mail size={14} className="shrink-0 text-slate-300" />
              <span>{client.email}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
