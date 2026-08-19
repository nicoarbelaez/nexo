import type { ComponentProps } from 'react';

import {
  pageContentClassName,
  type PageContentVariant,
} from '@/shared/page/page-content/page-content-variants';

type PageContentProps = ComponentProps<'div'> & {
  variant?: PageContentVariant;
  /** Nest inside the shell canvas without repeating horizontal padding. */
  padded?: boolean;
};

/**
 * Global page canvas. The app shell mounts `variant="full"` once; pages must
 * not invent their own `mx-auto max-w-* px-*` wrappers.
 */
export function PageContent({
  variant = 'full',
  padded = true,
  className,
  ...props
}: PageContentProps) {
  return (
    <div
      data-slot="page-content"
      data-variant={variant}
      className={pageContentClassName({ variant, padded, className })}
      {...props}
    />
  );
}
