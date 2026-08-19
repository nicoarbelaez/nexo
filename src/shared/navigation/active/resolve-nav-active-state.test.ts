import { describe, expect, it } from 'vitest';

import { resolveNavActiveState } from '@/shared/navigation/active/resolve-nav-active-state';
import type { NavSection } from '@/shared/navigation/types';

const sections: NavSection[] = [
  {
    id: 'main',
    items: [
      {
        id: 'dashboard',
        title: 'Dashboard',
        href: '/dashboard',
        match: 'exact',
      },
      {
        id: 'docs',
        title: 'Documentos',
        items: [
          { id: 'quotes', title: 'Cotizaciones', href: '/quotes' },
          { id: 'preview', title: 'Preview PDF', href: '/preview' },
        ],
      },
      {
        id: 'settings',
        title: 'Ajustes',
        href: '/settings',
      },
    ],
  },
];

describe('resolveNavActiveState', () => {
  it('marks a leaf item active and opens its parent collapsible', () => {
    expect(resolveNavActiveState(sections, '/preview')).toEqual({
      activeItemId: 'docs',
      activeSubItemId: 'preview',
      openCollapsibleIds: ['docs'],
    });
  });

  it('marks a top-level link active with no collapsibles open', () => {
    expect(resolveNavActiveState(sections, '/dashboard')).toEqual({
      activeItemId: 'dashboard',
      activeSubItemId: null,
      openCollapsibleIds: [],
    });
  });

  it('prefers the most specific matching sub-item over a parent href', () => {
    const withParentHref: NavSection[] = [
      {
        id: 'main',
        items: [
          {
            id: 'docs',
            title: 'Documentos',
            href: '/docs',
            items: [{ id: 'quotes', title: 'Cotizaciones', href: '/docs/quotes' }],
          },
        ],
      },
    ];

    expect(resolveNavActiveState(withParentHref, '/docs/quotes')).toEqual({
      activeItemId: 'docs',
      activeSubItemId: 'quotes',
      openCollapsibleIds: ['docs'],
    });
  });

  it('returns null ids when no nav entry matches', () => {
    expect(resolveNavActiveState(sections, '/unknown')).toEqual({
      activeItemId: null,
      activeSubItemId: null,
      openCollapsibleIds: [],
    });
  });

  it('activates nested routes via prefix match on sub-items', () => {
    expect(resolveNavActiveState(sections, '/quotes/abc')).toEqual({
      activeItemId: 'docs',
      activeSubItemId: 'quotes',
      openCollapsibleIds: ['docs'],
    });
  });
});
