import type { ReactNode } from 'react';

type Props = {
  /** Título opcional que se muestra en la parte superior con estilo label. */
  title?: string;
  /** Contenido principal de la tarjeta. */
  children: ReactNode;
  /** Clases adicionales de Tailwind para posicionamiento o ajustes finos. */
  className?: string;
};

/**
 * Componente UI base para bloques de información destacados con fondo sutil.
 * Ideal para conceptos, notas o detalles secundarios en el documento.
 */
export function InfoCard({ title, children, className = '' }: Props) {
  return (
    <div
      className={`rounded-xl border border-slate-100 bg-slate-50 p-5 ${className}`}
    >
      {title && (
        <h3 className="mb-3 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
          {title}
        </h3>
      )}
      <div className="relative">{children}</div>
    </div>
  );
}
