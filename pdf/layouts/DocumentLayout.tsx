import type { ReactNode } from 'react';

type ContactItem = {
  icon: ReactNode;
  value: string;
  href?: string;
};

type Props = {
  title: string;
  number: string;
  date?: string;
  issuerName: string;
  issuerPosition: string;
  logoUrl?: string;
  contact?: ContactItem[];
  children: ReactNode;
};

const colombiaBadgeStyle = {
  background:
    'linear-gradient(to bottom, #fcd116 33.3%, #003893 33.3%, #003893 66.6%, #ce1126 66.6%)',
};

export function DocumentLayout({
  title,
  number,
  date,
  issuerName,
  issuerPosition,
  logoUrl,
  contact = [],
  children,
}: Props) {
  return (
    <div className="mx-auto max-w-4xl overflow-hidden bg-white">
      <header className="relative flex items-start justify-between overflow-hidden bg-slate-900 p-8 text-white">
        <div className="z-10 flex items-start gap-5">
          {logoUrl && (
            <div className="relative shrink-0">
              <img
                src={logoUrl}
                alt="Logo"
                className="h-16 w-16 object-contain"
              />
              <div
                className="absolute -right-1 -bottom-1 h-6 w-6 rounded-full border-4 border-slate-900 shadow-lg"
                style={colombiaBadgeStyle}
              />
            </div>
          )}

          <div>
            <h1 className="text-xl leading-none font-bold tracking-tight">
              {issuerName}
            </h1>
            <p className="mt-1 text-[11px] leading-none font-semibold tracking-widest text-blue-400 uppercase">
              {issuerPosition}
            </p>

            {contact.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-300">
                {contact.map((item, i) =>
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
          <h2 className="mt-2 text-3xl leading-none font-light">{number}</h2>
          {date && (
            <p className="mt-1 text-xs leading-none text-slate-400">{date}</p>
          )}
        </div>

        <div className="bg-brand-600/10 pointer-events-none absolute top-0 right-0 -mt-32 -mr-32 h-64 w-64 rounded-full" />
      </header>

      <div className="flex flex-col gap-6 p-8">{children}</div>
    </div>
  );
}
