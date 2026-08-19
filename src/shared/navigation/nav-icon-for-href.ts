import type { LucideIcon } from 'lucide-react';

import { appNav } from '@/shared/navigation/app-nav';

/** Icon from the nav registry. Crumbs stay serializable (no component on the DTO). */
export function navIconForHref(href: string): LucideIcon | undefined {
  const entry = appNav.findByHref(href);
  if (!entry || !('icon' in entry)) return undefined;
  return entry.icon;
}
