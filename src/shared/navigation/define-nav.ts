import type { AppNavConfig, NavItem, NavSubItem } from '@/shared/navigation/types';

export type DefinedNav = AppNavConfig & {
  flatHrefs: () => string[];
  findByHref: (href: string) => NavItem | NavSubItem | null;
};

function assertUniqueIds(config: AppNavConfig): void {
  const seen = new Set<string>();

  const claim = (id: string) => {
    if (seen.has(id)) {
      throw new Error(`Duplicate nav id: ${id}`);
    }
    seen.add(id);
  };

  for (const section of config.sections) {
    claim(section.id);
    for (const item of section.items) {
      claim(item.id);
      const hasHref = Boolean(item.href);
      const hasItems = Boolean(item.items?.length);
      if (!hasHref && !hasItems) {
        throw new Error(`Nav item "${item.id}" requires either href or nested items`);
      }
      for (const sub of item.items ?? []) {
        claim(sub.id);
      }
    }
  }
}

/** Validates and freezes a nav config for the app shell. */
export function defineNav(config: AppNavConfig): DefinedNav {
  assertUniqueIds(config);

  const flatEntries = (): Array<NavItem | NavSubItem> => {
    const entries: Array<NavItem | NavSubItem> = [];
    for (const section of config.sections) {
      for (const item of section.items) {
        if (item.href) entries.push(item);
        for (const sub of item.items ?? []) {
          entries.push(sub);
        }
      }
    }
    return entries;
  };

  const nav: DefinedNav = {
    ...config,
    flatHrefs: () =>
      flatEntries()
        .map((entry) => ('href' in entry ? entry.href : undefined))
        .filter((href): href is string => Boolean(href)),
    findByHref: (href: string) => flatEntries().find((entry) => entry.href === href) ?? null,
  };

  return Object.freeze(nav);
}
