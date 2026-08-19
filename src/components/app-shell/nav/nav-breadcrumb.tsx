'use client';

import { createElement, Fragment } from 'react';
import Link from 'next/link';
import { ChevronRightIcon } from 'lucide-react';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { NavBreadcrumb } from '@/shared/navigation/breadcrumb/resolve-nav-breadcrumbs';
import { selectMobileCrumbs } from '@/shared/navigation/breadcrumb/resolve-nav-breadcrumbs';
import { navIconForHref } from '@/shared/navigation/nav-icon-for-href';

function NavGlyph({ href, className }: { href: string; className?: string }) {
  const Icon = navIconForHref(href);
  if (!Icon) return null;
  return createElement(Icon, { 'aria-hidden': true, className });
}

type NavBreadcrumbTrailProps = {
  crumbs: NavBreadcrumb[];
  className?: string;
};

/** ReUI c-breadcrumb-14: ghost buttons + optional nav icons (omit when missing). */
export function NavBreadcrumbTrail({
  crumbs,
  className,
}: NavBreadcrumbTrailProps) {
  if (crumbs.length === 0) return null;

  return (
    <Breadcrumb className={className}>
      <BreadcrumbList className="gap-1 sm:gap-1.5">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;

          return (
            <Fragment key={`${crumb.href}-${crumb.title}`}>
              {index > 0 ? <BreadcrumbSeparator /> : null}
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage
                    className={cn(
                      buttonVariants({ variant: 'ghost', size: 'sm' }),
                      'pointer-events-none font-medium text-foreground hover:bg-transparent',
                    )}
                  >
                    <NavGlyph href={crumb.href} />
                    {crumb.title}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    render={<Link href={crumb.href} />}
                    className={cn(
                      buttonVariants({ variant: 'ghost', size: 'sm' }),
                      'text-muted-foreground',
                    )}
                  >
                    <NavGlyph href={crumb.href} />
                    {crumb.title}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

/** Static crumbs only. Later crumbs shrink away so the section label stays. */
export function MobileNavCrumbs({ crumbs }: { crumbs: NavBreadcrumb[] }) {
  const staticCrumbs = selectMobileCrumbs(crumbs);
  const first = staticCrumbs[0];
  if (!first) return null;

  const rest = staticCrumbs.slice(1);
  const last = rest.at(-1);

  return (
    <nav
      aria-label="Ruta"
      className="pointer-events-none absolute inset-x-16 flex min-w-0 items-center justify-center text-sm font-medium"
    >
      <span className="flex min-w-0 max-w-full items-center justify-center gap-1">
        <NavGlyph href={first.href} className="size-4 shrink-0" />
        <span className="shrink-0">{first.title}</span>
        {last ? (
          <span className="min-w-0 shrink overflow-hidden whitespace-nowrap">
            <ChevronRightIcon
              aria-hidden
              className="mr-1 inline size-3.5 text-muted-foreground"
            />
            {last.title}
          </span>
        ) : null}
      </span>
    </nav>
  );
}
