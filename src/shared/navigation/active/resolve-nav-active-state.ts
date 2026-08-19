import { isNavPathActive } from '@/shared/navigation/active/is-nav-path-active';
import type { NavActiveState, NavItem, NavSection, NavSubItem } from '@/shared/navigation/types';

type MatchCandidate = {
  itemId: string;
  subItemId: string | null;
  href: string;
  specificity: number;
};

function hrefSpecificity(href: string): number {
  return href.replace(/\/+$/, '').split('/').filter(Boolean).length;
}

function collectCandidates(sections: NavSection[]): MatchCandidate[] {
  const candidates: MatchCandidate[] = [];

  for (const section of sections) {
    for (const item of section.items) {
      if (item.href) {
        candidates.push({
          itemId: item.id,
          subItemId: null,
          href: item.href,
          specificity: hrefSpecificity(item.href),
        });
      }
      for (const sub of item.items ?? []) {
        candidates.push({
          itemId: item.id,
          subItemId: sub.id,
          href: sub.href,
          specificity: hrefSpecificity(sub.href),
        });
      }
    }
  }

  return candidates;
}

function matchOptions(entry: NavItem | NavSubItem) {
  return { match: entry.match ?? ('prefix' as const) };
}

/** Resolves which nav item/sub-item is active and which collapsibles stay open. */
export function resolveNavActiveState(sections: NavSection[], pathname: string): NavActiveState {
  const byId = new Map<string, NavItem | NavSubItem>();
  for (const section of sections) {
    for (const item of section.items) {
      byId.set(item.id, item);
      for (const sub of item.items ?? []) {
        byId.set(sub.id, sub);
      }
    }
  }

  const matches = collectCandidates(sections)
    .filter((candidate) => {
      const entry = candidate.subItemId
        ? byId.get(candidate.subItemId)
        : byId.get(candidate.itemId);
      if (!entry || !('href' in entry) || !entry.href) return false;
      return isNavPathActive(pathname, entry.href, matchOptions(entry));
    })
    .sort((a, b) => b.specificity - a.specificity);

  const best = matches[0];
  if (!best) {
    return {
      activeItemId: null,
      activeSubItemId: null,
      openCollapsibleIds: [],
    };
  }

  const parent = byId.get(best.itemId) as NavItem | undefined;
  const hasChildren = Boolean(parent?.items?.length);

  return {
    activeItemId: best.itemId,
    activeSubItemId: best.subItemId,
    openCollapsibleIds: hasChildren && best.subItemId ? [best.itemId] : [],
  };
}
