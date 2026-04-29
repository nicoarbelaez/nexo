import React from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

type IconProps = { size?: number; className?: string };

type BlockTitleProps =
  | {
      /** Patrón rápido: icono + texto */
      title: string;
      icon: React.ComponentType<IconProps>;
      iconSize?: number;
      iconClassName?: string;
      className?: string;
      children?: never;
    }
  | {
      /** Patrón libre: cualquier JSX como hijo */
      children: React.ReactNode;
      title?: never;
      icon?: never;
      iconSize?: never;
      iconClassName?: never;
      className?: string;
    };

type BlockContentProps = {
  children: React.ReactNode;
  className?: string;
};

type BlockProps = {
  children: React.ReactNode;
  className?: string;
};

// ─── Sub-componentes ──────────────────────────────────────────────────────────

function BlockTitle({
  title,
  icon: Icon,
  iconSize = 14,
  iconClassName = 'text-blue-600',
  className = 'font-bold text-sm text-slate-800 mb-3 flex items-center gap-2',
  children,
}: BlockTitleProps) {
  return (
    <h4 className={className}>
      {Icon && <Icon size={iconSize} className={iconClassName} />}
      {title ?? children}
    </h4>
  );
}

function BlockContent({ children, className = '' }: BlockContentProps) {
  return <div className={className}>{children}</div>;
}

// ─── Componente principal ─────────────────────────────────────────────────────

export function Block({ children, className = '' }: BlockProps) {
  return <div className={className}>{children}</div>;
}

Block.Title = BlockTitle;
Block.Content = BlockContent;
