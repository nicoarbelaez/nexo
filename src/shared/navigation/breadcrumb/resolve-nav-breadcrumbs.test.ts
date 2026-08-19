import { describe, expect, it } from 'vitest';
import { UsersIcon } from 'lucide-react';

import {
  resolveNavBreadcrumbs,
  selectMobileCrumbs,
} from '@/shared/navigation/breadcrumb/resolve-nav-breadcrumbs';
import type { NavSection } from '@/shared/navigation/types';

const sections: NavSection[] = [
  {
    id: 'trabajo',
    items: [
      {
        id: 'dashboard',
        title: 'Inicio',
        href: '/dashboard',
        match: 'exact',
      },
      {
        id: 'clients',
        title: 'Clientes',
        href: '/clients',
        icon: UsersIcon,
        recordLabel: 'Cliente',
      },
      {
        id: 'quotes',
        title: 'Cotizaciones',
        href: '/quotes',
        items: [{ id: 'quotes-new', title: 'Nueva', href: '/quotes/new' }],
      },
    ],
  },
];

describe('resolveNavBreadcrumbs', () => {
  it('returns the matching nav item', () => {
    const crumbs = resolveNavBreadcrumbs(sections, '/clients');
    expect(crumbs).toHaveLength(1);
    expect(crumbs[0]?.title).toBe('Clientes');
    expect(crumbs[0]?.href).toBe('/clients');
    expect(crumbs[0]?.kind).toBe('static');
  });

  it('includes parent then child for nested nav items', () => {
    const crumbs = resolveNavBreadcrumbs(sections, '/quotes/new');
    expect(crumbs.map((crumb) => crumb.title)).toEqual(['Cotizaciones', 'Nueva']);
    expect(crumbs.every((crumb) => crumb.kind === 'static')).toBe(true);
  });

  it('adds a dynamic entity crumb when a title is registered', () => {
    const crumbs = resolveNavBreadcrumbs(sections, '/clients/abc', {
      entityTitles: { '/clients/abc': 'Acme S.A.' },
    });
    expect(crumbs.map((crumb) => crumb.title)).toEqual(['Cliente', 'Acme S.A.']);
    expect(crumbs[0]?.kind).toBe('static');
    expect(crumbs[1]?.kind).toBe('dynamic');
    expect(crumbs[1]?.href).toBe('/clients/abc');
  });

  it('uses recordLabel on record routes even before the entity title loads', () => {
    const crumbs = resolveNavBreadcrumbs(sections, '/clients/abc');
    expect(crumbs.map((crumb) => crumb.title)).toEqual(['Cliente']);
    expect(crumbs[0]?.kind).toBe('static');
  });

  it('appends a static action after the entity on nested record paths', () => {
    const crumbs = resolveNavBreadcrumbs(sections, '/quotes/cmsqq81jc000ghk9e1l0hykmt/edit', {
      entityTitles: {
        '/quotes/cmsqq81jc000ghk9e1l0hykmt': 'Propuesta web',
      },
    });
    expect(crumbs.map((crumb) => crumb.title)).toEqual([
      'Cotizaciones',
      'Propuesta web',
      'Edición',
    ]);
    expect(crumbs.map((crumb) => crumb.kind)).toEqual(['static', 'dynamic', 'static']);
  });

  it('resolves action segments when the path is not a sidebar sub-item', () => {
    const quotesOnly: NavSection[] = [
      {
        id: 'trabajo',
        items: [{ id: 'quotes', title: 'Cotizaciones', href: '/quotes' }],
      },
    ];
    const crumbs = resolveNavBreadcrumbs(quotesOnly, '/quotes/new');
    expect(crumbs.map((crumb) => crumb.title)).toEqual(['Cotizaciones', 'Nueva']);
    expect(crumbs.every((crumb) => crumb.kind === 'static')).toBe(true);
  });

  it('returns an empty trail when nothing matches', () => {
    expect(resolveNavBreadcrumbs(sections, '/unknown')).toEqual([]);
  });
});

describe('selectMobileCrumbs', () => {
  it('keeps only static crumbs so entity names stay desktop-only', () => {
    const crumbs = resolveNavBreadcrumbs(sections, '/quotes/cmsqq81jc000ghk9e1l0hykmt/edit', {
      entityTitles: {
        '/quotes/cmsqq81jc000ghk9e1l0hykmt': 'Propuesta web',
      },
    });
    expect(selectMobileCrumbs(crumbs).map((crumb) => crumb.title)).toEqual([
      'Cotizaciones',
      'Edición',
    ]);
  });

  it('shows the section label on a record detail', () => {
    const crumbs = resolveNavBreadcrumbs(sections, '/clients/abc', {
      entityTitles: { '/clients/abc': 'Acme S.A.' },
    });
    expect(selectMobileCrumbs(crumbs).map((crumb) => crumb.title)).toEqual(['Cliente']);
  });
});
