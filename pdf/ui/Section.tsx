import React from 'react';
import { cn } from '@/lib/utils';

interface SectionProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Section - Componente de alto nivel para separar grandes ideas o bloques de contenido en la página.
 */
export function Section({ children, className }: SectionProps) {
  return (
    <section className={cn('break-inside-avoid', className)}>
      {children}
    </section>
  );
}

function SectionTitle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h3
      className={cn(
        'mb-4 border-b border-slate-200 pb-2 text-sm font-bold tracking-wide text-slate-900 uppercase',
        className,
      )}
    >
      {children}
    </h3>
  );
}

function SectionContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

function SectionFooter({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <footer className={cn('mt-4', className)}>{children}</footer>;
}

Section.Title = SectionTitle;
Section.Content = SectionContent;
Section.Footer = SectionFooter;
