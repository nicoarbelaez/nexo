import type { LucideIcon } from 'lucide-react';

/** Leaf link in the app sidebar. */
export type NavSubItem = {
  id: string;
  title: string;
  href: string;
  /** Exact match only when true; default is prefix match. */
  match?: 'exact' | 'prefix';
};

/** Top-level group; may be a direct link or a collapsible with children. */
export type NavItem = {
  id: string;
  title: string;
  href?: string;
  icon?: LucideIcon;
  match?: 'exact' | 'prefix';
  items?: NavSubItem[];
  /** Breadcrumb label on record routes (e.g. Clientes → Cliente). */
  recordLabel?: string;
  /** Static list-page subtitle (RSC heading). */
  description?: string;
};

export type NavSection = {
  id: string;
  label?: string;
  items: NavItem[];
};

export type AppNavConfig = {
  brand: {
    title: string;
    href: string;
    description?: string;
  };
  sections: NavSection[];
};

export type NavActiveState = {
  activeItemId: string | null;
  activeSubItemId: string | null;
  /** Parent collapsible ids that should stay open because a child is active. */
  openCollapsibleIds: string[];
};
