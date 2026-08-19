'use client';

import { NavBreadcrumbTrail } from '@/components/app-shell/nav/nav-breadcrumb';
import { useResolvedBreadcrumbs } from '@/shared/navigation/breadcrumb/use-resolved-breadcrumbs';

type AppInsetHeaderProps = {
  initialPathname?: string;
};

/** Desktop inset title bar. Mobile title chrome lives in AppHeader. */
export function AppInsetHeader({ initialPathname = '/' }: AppInsetHeaderProps) {
  const crumbs = useResolvedBreadcrumbs(initialPathname);

  if (crumbs.length === 0) return null;

  return (
    <header className="hidden h-(--header-height) shrink-0 items-center border-b border-border bg-background px-4 md:flex">
      <NavBreadcrumbTrail crumbs={crumbs} />
    </header>
  );
}
