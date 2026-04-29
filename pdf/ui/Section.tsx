import React from 'react';
import { cn } from '@/lib/utils';

interface SectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  titleClassName?: string;
}

/**
 * Section — Componente de alto nivel para separar grandes ideas o bloques de contenido en la página.
 * Implementa el diseño de "section-block" con un título subrayado y en mayúsculas.
 */
export function Section({
  title,
  children,
  className = '',
  titleClassName = '',
}: SectionProps) {
  return (
    <section className={cn('section-block mb-8', className)}>
      <h3
        className={cn(
          'mb-4 border-b border-slate-200 pb-2 text-sm font-bold tracking-wide text-slate-900 uppercase',
          titleClassName,
        )}
      >
        {title}
      </h3>
      {children}
    </section>
  );
}
