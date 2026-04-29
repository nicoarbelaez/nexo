import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

type ClassName = { className?: string };

type TableProps = { children: ReactNode } & ClassName;
type TableHeaderProps = { children: ReactNode } & ClassName;
type TableBodyProps = { children: ReactNode } & ClassName;
type TableFooterProps = { children: ReactNode } & ClassName;
type TableRowProps = { children: ReactNode } & ClassName;

type TableHeadProps = ThHTMLAttributes<HTMLTableCellElement> & {
  children?: ReactNode;
};

type TableCellProps = TdHTMLAttributes<HTMLTableCellElement> & {
  children?: ReactNode;
};

// ─── Primitivos ───────────────────────────────────────────────────────────────

export function Table({ children, className = '' }: TableProps) {
  return (
    <div
      className={`overflow-hidden rounded-lg border border-slate-100 ${className}`}
    >
      <table className="w-full text-sm">{children}</table>
    </div>
  );
}

export function TableHeader({ children, className = '' }: TableHeaderProps) {
  return <thead className={className}>{children}</thead>;
}

export function TableBody({ children, className = '' }: TableBodyProps) {
  return <tbody className={className}>{children}</tbody>;
}

export function TableFooter({ children, className = '' }: TableFooterProps) {
  return <tfoot className={className}>{children}</tfoot>;
}

export function TableRow({ children, className = '' }: TableRowProps) {
  return <tr className={className}>{children}</tr>;
}

export function TableHead({
  children,
  className = '',
  ...props
}: TableHeadProps) {
  return (
    <th
      className={`px-4 py-4 text-left text-[10px] font-bold tracking-wider text-slate-900 uppercase ${className}`}
      {...props}
    >
      {children}
    </th>
  );
}

export function TableCell({
  children,
  className = '',
  ...props
}: TableCellProps) {
  return (
    <td className={`px-4 py-4 ${className}`} {...props}>
      {children}
    </td>
  );
}
