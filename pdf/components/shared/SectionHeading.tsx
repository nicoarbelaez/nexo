import React from 'react';

type IconProps = { size?: number; className?: string };

type Props = {
  title: string;
  icon: React.ComponentType<IconProps>;
  iconSize?: number;
  className?: string;
  iconClassName?: string;
};

/**
 * SectionHeading — título con icono inline para secciones del PDF.
 */
export function SectionHeading({
  title,
  icon: Icon,
  iconSize = 14,
  className = 'font-bold text-sm text-slate-800 mb-3 flex items-center gap-2',
  iconClassName = 'text-blue-600',
}: Props) {
  return (
    <h4 className={className}>
      <Icon size={iconSize} className={iconClassName} />
      {title}
    </h4>
  );
}
