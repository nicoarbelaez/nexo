import { normalizeNavPathname } from '@/shared/navigation/active/is-nav-path-active';
import { resolveNavActiveState } from '@/shared/navigation/active/resolve-nav-active-state';
import { BREADCRUMB_ACTION_LABELS } from '@/shared/navigation/breadcrumb/breadcrumb-actions';
import type { NavItem, NavSection } from '@/shared/navigation/types';

export type BreadcrumbKind = 'static' | 'dynamic';

export type NavBreadcrumb = {
  title: string;
  href: string;
  kind: BreadcrumbKind;
};

export type ResolveNavBreadcrumbsOptions = {
  entityTitles?: Record<string, string>;
};

function findItem(sections: NavSection[], id: string | null): NavItem | undefined {
  if (!id) return undefined;
  for (const section of sections) {
    const item = section.items.find((entry) => entry.id === id);
    if (item) return item;
  }
  return undefined;
}

function remainderSegments(pathname: string, href: string): string[] {
  const current = normalizeNavPathname(pathname);
  const base = normalizeNavPathname(href);
  if (current === base) return [];
  if (!current.startsWith(`${base}/`)) return [];
  return current
    .slice(base.length + 1)
    .split('/')
    .filter(Boolean);
}

function appendRecordTrail(
  crumbs: NavBreadcrumb[],
  item: NavItem,
  matchedHref: string,
  pathname: string,
  entityTitles: Record<string, string>,
): NavBreadcrumb[] {
  const segments = remainderSegments(pathname, matchedHref);
  if (segments.length === 0) return crumbs;

  const last = segments.at(-1) ?? '';
  const actionLabel = BREADCRUMB_ACTION_LABELS[last];
  const recordSegments = actionLabel ? segments.slice(0, -1) : segments;
  const entityId = recordSegments[0];
  const next = [...crumbs];

  if (entityId && item.recordLabel && next[0]) {
    next[0] = { ...next[0], title: item.recordLabel };
  }

  if (entityId) {
    const entityHref = `${normalizeNavPathname(matchedHref)}/${entityId}`;
    const entityTitle = entityTitles[entityHref];
    if (entityTitle) {
      next.push({
        title: entityTitle,
        href: entityHref,
        kind: 'dynamic',
      });
    }
  }

  if (actionLabel) {
    next.push({
      title: actionLabel,
      href: normalizeNavPathname(pathname),
      kind: 'static',
    });
  }

  return next;
}

/** Trail from the nav registry, plus record names and known action segments. */
export function resolveNavBreadcrumbs(
  sections: NavSection[],
  pathname: string,
  options: ResolveNavBreadcrumbsOptions = {},
): NavBreadcrumb[] {
  const entityTitles = options.entityTitles ?? {};
  const active = resolveNavActiveState(sections, pathname);
  const item = findItem(sections, active.activeItemId);
  if (!item?.href) return [];

  const crumbs: NavBreadcrumb[] = [{ title: item.title, href: item.href, kind: 'static' }];

  let matchedHref = item.href;

  if (active.activeSubItemId) {
    const sub = item.items?.find((entry) => entry.id === active.activeSubItemId);
    if (sub) {
      crumbs.push({ title: sub.title, href: sub.href, kind: 'static' });
      matchedHref = sub.href;
    }
  }

  return appendRecordTrail(crumbs, item, matchedHref, pathname, entityTitles);
}

/** Mobile chrome omits entity names; overflow drops later static crumbs in CSS. */
export function selectMobileCrumbs(crumbs: NavBreadcrumb[]): NavBreadcrumb[] {
  return crumbs.filter((crumb) => crumb.kind === 'static');
}
