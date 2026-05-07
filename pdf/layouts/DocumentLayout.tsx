import type { ReactNode } from 'react';
import type { Issuer } from '@/pdf/schemas/shared';
import { Phone, Mail, Globe } from '@/pdf/components/icons';
import { defaultIssuer, getIssuerLogoUrl } from '@/pdf/config/issuer';
import { formatLongDate } from '@/pdf/utils/date';

type ContactItem = {
  icon: ReactNode;
  value: string;
  href?: string;
};

/**
 * Props del layout del documento.
 *
 * Todos los campos relacionados al emisor son opcionales: si no se pasan,
 * se usan los datos del emisor por defecto (configuración global del sistema).
 *
 * Esto permite que cualquier template futuro funcione sin necesidad de conocer
 * ni propagar los datos del emisor manualmente.
 */
type Props = {
  title: string;
  date?: string;
  validUntilDate?: string;
  /** Número o referencia del documento. */
  number: number | string;
  /** Prefijo opcional para el número (ej: "CC-"). */
  numberPrefix?: string;
  /** Cantidad mínima de dígitos para el número (ej: 4 -> "0013"). */
  numberPadding?: number;
  /**
   * Override parcial del emisor. Solo los campos aquí provistos sobreescriben
   * la configuración por defecto. Útil para casos excepcionales.
   */
  issuer?: Partial<Issuer>;
  /**
   * URL del logo. Si no se provee, usa el logo del emisor por defecto.
   */
  logoUrl?: string;
  /**
   * Lista de contactos adicional. Si no se provee, se construye automáticamente
   * desde los datos del emisor (teléfono, email, sitio web).
   */
  contact?: ContactItem[];
  children: ReactNode;
  footer?: ReactNode;
};

const colombiaBadgeStyle = {
  background:
    'linear-gradient(to bottom, #fcd116 33.3%, #003893 33.3%, #003893 66.6%, #ce1126 66.6%)',
};

export function DocumentLayout({
  title,
  number,
  numberPrefix,
  numberPadding,
  date,
  validUntilDate,
  issuer: issuerOverride,
  logoUrl,
  contact,
  children,
  footer,
}: Props) {
  const formattedNumber =
    typeof number === 'number'
      ? `${numberPrefix ?? ''}${number.toString().padStart(numberPadding ?? 0, '0')}`
      : number;

  const issuer: Issuer = issuerOverride
    ? { ...defaultIssuer, ...issuerOverride }
    : defaultIssuer;

  const resolvedLogoUrl = logoUrl ?? getIssuerLogoUrl();

  const resolvedContact: ContactItem[] = contact ?? [
    { icon: <Phone size={10} />, value: issuer.phone },
    {
      icon: <Mail size={10} />,
      value: issuer.email,
      href: `mailto:${issuer.email}`,
    },
    {
      icon: <Globe size={10} />,
      value: issuer.website,
      href: issuer.website,
    },
  ];

  return (
    <div className="mx-auto flex min-h-screen max-w-4xl flex-col overflow-hidden bg-white">
      <header className="relative flex items-start justify-between overflow-hidden bg-slate-900 p-8 text-white">
        <div className="z-10 flex items-start gap-5">
          <div className="relative shrink-0">
            <img
              src={resolvedLogoUrl}
              alt="Logo"
              className="h-16 w-16 object-contain"
            />
            <div
              className="absolute -right-1 -bottom-1 h-6 w-6 rounded-full border-4 border-slate-900 shadow-lg"
              style={colombiaBadgeStyle}
            />
          </div>

          <div>
            <h1 className="text-xl leading-none font-bold tracking-tight">
              {issuer.name}
            </h1>
            <p className="text-2xs mt-1 leading-none font-semibold tracking-widest text-blue-400 uppercase">
              {issuer.position}
            </p>

            {resolvedContact.length > 0 && (
              <div className="text-2xs mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-300">
                {resolvedContact.map((item, i) =>
                  item.href ? (
                    <a
                      key={i}
                      href={item.href}
                      className="flex items-center gap-1 text-slate-300 no-underline transition-colors hover:text-white"
                    >
                      <span className="shrink-0 text-blue-400">
                        {item.icon}
                      </span>
                      <span>{item.value}</span>
                    </a>
                  ) : (
                    <span key={i} className="flex items-center gap-1">
                      <span className="shrink-0 text-blue-400">
                        {item.icon}
                      </span>
                      <span>{item.value}</span>
                    </span>
                  ),
                )}
              </div>
            )}
          </div>
        </div>

        <div className="z-10 text-right">
          <span className="rounded bg-white/10 px-2 py-1 text-[9px] font-bold tracking-widest text-blue-400 uppercase">
            {title}
          </span>
          <h2 className="mt-2 text-3xl leading-none font-light">
            {formattedNumber}
          </h2>
          {date && (
            <p className="mt-1 text-xs leading-none text-slate-400">
              {formatLongDate(date)}
            </p>
          )}
          {validUntilDate && (
            <p className="text-brand-400 text-2xs mt-1 leading-none">
              Valido hasta: {formatLongDate(validUntilDate)}
            </p>
          )}
        </div>

        <div className="bg-brand-600/10 pointer-events-none absolute top-0 right-0 -mt-32 -mr-32 h-64 w-64 rounded-full" />
      </header>

      <div className="flex flex-1 flex-col gap-6 p-8">{children}</div>
      {footer}
    </div>
  );
}
