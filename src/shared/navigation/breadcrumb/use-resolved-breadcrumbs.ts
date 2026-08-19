'use client';

import { usePathname } from 'next/navigation';

import { useEntityBreadcrumbStore } from '@/shared/navigation/breadcrumb/entity-breadcrumb-store';
import { resolveNavBreadcrumbs } from '@/shared/navigation/breadcrumb/resolve-nav-breadcrumbs';
import { appNav } from '@/shared/navigation/app-nav';

/** Sidebar + registered entity titles + known actions, for the current path. */
export function useResolvedBreadcrumbs(initialPathname = '/') {
  const pathname = usePathname() || initialPathname;
  const titlesByHref = useEntityBreadcrumbStore((state) => state.titlesByHref);
  return resolveNavBreadcrumbs(appNav.sections, pathname, {
    entityTitles: titlesByHref,
  });
}
