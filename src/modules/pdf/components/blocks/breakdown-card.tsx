import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

type Props = { children: ReactNode; className?: string };

function BreakdownCardRoot({ children, className }: Props) {
  return (
    <div
      className={cn(
        'border-t-brand-600 break-inside-avoid rounded-xl border-t-4 border-x-slate-200 border-b-slate-200 bg-white p-5 shadow-md',
        className,
      )}
    >
      {children}
    </div>
  );
}

function Header({ children, className }: Props) {
  return (
    <h4
      className={cn(
        'text-3xs mb-3 border-b border-slate-100 pb-2 font-bold tracking-widest text-slate-400 uppercase',
        className,
      )}
    >
      {children}
    </h4>
  );
}

function Content({ children, className }: Props) {
  return <div className={cn('space-y-1.5', className)}>{children}</div>;
}

function Items({ children, className }: Props) {
  return <div className={cn('space-y-1', className)}>{children}</div>;
}

function Totals({ children, className }: Props) {
  return (
    <div className={cn('border-t border-slate-200 pt-2 pb-1', className)}>
      {children}
    </div>
  );
}

function Footer({ children, className }: Props) {
  return (
    <div className={cn('border-t border-slate-100 pt-2', className)}>
      {children}
    </div>
  );
}

export const BreakdownCard = Object.assign(BreakdownCardRoot, {
  Header,
  Content,
  Items,
  Totals,
  Footer,
});
