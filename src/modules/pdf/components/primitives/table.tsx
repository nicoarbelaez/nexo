import { cn } from '@/lib/utils';
import React from 'react';
import type {
  ReactNode,
  HTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from 'react';
import { CornerDownRight } from '@/modules/pdf/components/primitives/icons';

export type TableSize = 'sm' | 'md' | 'lg';

type WithSize = {
  __size?: TableSize;
};

type TableProps = {
  children: ReactNode;
  className?: string;
  size?: TableSize;
};

type TableHeaderProps = HTMLAttributes<HTMLTableSectionElement> &
  WithSize & {
    children: ReactNode;
  };

type TableBodyProps = HTMLAttributes<HTMLTableSectionElement> &
  WithSize & {
    children: ReactNode;
  };

type TableFooterProps = HTMLAttributes<HTMLTableSectionElement> &
  WithSize & {
    children: ReactNode;
  };

type TableRowProps = HTMLAttributes<HTMLTableRowElement> &
  WithSize & {
    children: ReactNode;
  };

type TableHeadProps = ThHTMLAttributes<HTMLTableCellElement> &
  WithSize & {
    children?: ReactNode;
  };

type TableCellProps = TdHTMLAttributes<HTMLTableCellElement> &
  WithSize & {
    children?: ReactNode;
  };

const tableSizes: Record<
  TableSize,
  {
    table: string;
    head: string;
    cell: string;
    subCell: string;
  }
> = {
  sm: {
    table: 'text-xs',
    head: 'px-3 py-2 text-[9px]',
    cell: 'px-3 py-2',
    subCell: 'px-3 py-1.5 text-2xs',
  },
  md: {
    table: 'text-sm',
    head: 'px-4 py-4 text-2xs',
    cell: 'px-4 py-3',
    subCell: 'px-4 py-2 text-xs',
  },
  lg: {
    table: 'text-base',
    head: 'px-5 py-5 text-2xs',
    cell: 'px-5 py-4',
    subCell: 'px-5 py-3 text-sm',
  },
};

function injectTableSize(children: ReactNode, size: TableSize): ReactNode {
  return React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return child;

    if (typeof child.type === 'string') return child;

    if (child.type === React.Fragment) {
      const inner: ReactNode = injectTableSize(
        (child.props as { children: ReactNode }).children,
        size,
      );
      return React.cloneElement(child, {}, inner);
    }

    return React.cloneElement(
      child as React.ReactElement<Record<string, unknown>>,
      {
        __size: size,
      },
    );
  });
}

export function Table({ children, className = '', size = 'md' }: TableProps) {
  const enhancedChildren = injectTableSize(children, size);

  return (
    <div
      className={cn(
        'block w-full table-auto break-inside-avoid overflow-hidden rounded-lg border border-slate-100',
        className,
      )}
    >
      <table className={cn('w-full', tableSizes[size].table)}>
        {enhancedChildren}
      </table>
    </div>
  );
}

export function TableHeader({
  children,
  className = '',
  __size = 'md',
  ...props
}: TableHeaderProps) {
  const enhancedChildren = injectTableSize(children, __size);

  return (
    <thead
      className={cn('border-b border-slate-200 bg-slate-50', className)}
      {...props}
    >
      {enhancedChildren}
    </thead>
  );
}
export function TableFooterLabel({
  children,
  className = '',
  __size = 'md',
  ...props
}: TableCellProps) {
  const sizes = tableSizes[__size];

  return (
    <td
      className={cn(
        'text-right font-bold tracking-widest text-slate-400 uppercase',
        sizes.head,
        className,
      )}
      {...props}
    >
      {children}
    </td>
  );
}

export function TableBody({
  children,
  className = '',
  __size = 'md',
  ...props
}: TableBodyProps) {
  const enhancedChildren = injectTableSize(children, __size);

  return (
    <tbody className={className} {...props}>
      {enhancedChildren}
    </tbody>
  );
}

export function TableFooter({
  children,
  className = '',
  __size = 'md',
  ...props
}: TableFooterProps) {
  const enhancedChildren = injectTableSize(children, __size);

  return (
    <tfoot
      className={cn('border-t-2 border-slate-200 bg-slate-50/80', className)}
      {...props}
    >
      {enhancedChildren}
    </tfoot>
  );
}

export function TableRow({
  children,
  className = '',
  __size = 'md',
  ...props
}: TableRowProps) {
  const enhancedChildren = injectTableSize(children, __size);

  return (
    <tr className={cn('border-b border-slate-100', className)} {...props}>
      {enhancedChildren}
    </tr>
  );
}

export function TableSubRow({
  children,
  className = '',
  __size = 'md',
  ...props
}: TableRowProps) {
  const enhancedChildren = injectTableSize(children, __size);

  return (
    <tr
      className={cn(
        'border-b border-slate-100 bg-slate-50/30 text-xs text-slate-500',
        className,
      )}
      {...props}
    >
      {enhancedChildren}
    </tr>
  );
}

export function TableHead({
  children,
  className = '',
  __size = 'md',
  ...props
}: TableHeadProps) {
  const sizes = tableSizes[__size];

  return (
    <th
      className={cn(
        'text-right font-bold tracking-wider whitespace-nowrap text-slate-900 uppercase',
        sizes.head,
        className,
      )}
      {...props}
    >
      {children}
    </th>
  );
}

export function TableCell({
  children,
  className = '',
  __size = 'md',
  ...props
}: TableCellProps) {
  const sizes = tableSizes[__size];

  return (
    <td
      className={cn(
        'text-right align-middle wrap-break-word whitespace-normal text-slate-700',
        sizes.cell,
        className,
      )}
      {...props}
    >
      {children}
    </td>
  );
}

export function TableSubCell({
  children,
  className = '',
  __size = 'md',
  ...props
}: TableCellProps) {
  const sizes = tableSizes[__size];

  return (
    <TableCell
      className={cn('py-2 text-slate-500', sizes.subCell, className)}
      __size={__size}
      {...props}
    >
      {children}
    </TableCell>
  );
}

interface TableSubCellPrimaryProps extends TableCellProps {
  icon?: React.ComponentType<{ size?: number; className?: string }>;
}

export function TableSubCellPrimary({
  children,
  className = '',
  icon: Icon = CornerDownRight,
  __size = 'md',
  ...props
}: TableSubCellPrimaryProps) {
  const sizes = tableSizes[__size];

  return (
    <TableSubCell
      className={cn(
        sizes.subCell,
        'flex items-start gap-2',
        'pl-10 text-left',
        className,
      )}
      __size={__size}
      {...props}
    >
      <Icon size={12} className="mt-0.5 shrink-0 text-slate-300" />
      <span className="min-w-0 flex-1 wrap-break-word">{children}</span>
    </TableSubCell>
  );
}
