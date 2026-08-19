import { describe, expect, it } from 'vitest';

import { defineNav } from '@/shared/navigation/define-nav';

describe('defineNav', () => {
  it('registers brand + sections into a frozen config', () => {
    const nav = defineNav({
      brand: {
        title: 'Nexo',
        href: '/dashboard',
        description: 'Facturación',
      },
      sections: [
        {
          id: 'main',
          label: 'Principal',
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
              items: [{ id: 'preview', title: 'Preview', href: '/preview' }],
            },
          ],
        },
      ],
    });

    expect(nav.brand.title).toBe('Nexo');
    expect(nav.sections).toHaveLength(1);
    expect(nav.sections[0]?.items.map((item) => item.id)).toEqual(['dashboard', 'docs']);
    expect(Object.isFrozen(nav)).toBe(true);
  });

  it('rejects duplicate item ids across sections', () => {
    expect(() =>
      defineNav({
        brand: { title: 'Nexo', href: '/' },
        sections: [
          {
            id: 'a',
            items: [{ id: 'same', title: 'A', href: '/a' }],
          },
          {
            id: 'b',
            items: [{ id: 'same', title: 'B', href: '/b' }],
          },
        ],
      }),
    ).toThrow(/duplicate/i);
  });

  it('rejects duplicate sub-item ids', () => {
    expect(() =>
      defineNav({
        brand: { title: 'Nexo', href: '/' },
        sections: [
          {
            id: 'main',
            items: [
              {
                id: 'group',
                title: 'Grupo',
                items: [
                  { id: 'dup', title: 'Uno', href: '/one' },
                  { id: 'dup', title: 'Dos', href: '/two' },
                ],
              },
            ],
          },
        ],
      }),
    ).toThrow(/duplicate/i);
  });

  it('requires either href or nested items on every top-level entry', () => {
    expect(() =>
      defineNav({
        brand: { title: 'Nexo', href: '/' },
        sections: [
          {
            id: 'main',
            items: [{ id: 'broken', title: 'Roto' }],
          },
        ],
      }),
    ).toThrow(/href|items/i);
  });

  it('exposes a flat list helper for quick page registration lookups', () => {
    const nav = defineNav({
      brand: { title: 'Nexo', href: '/dashboard' },
      sections: [
        {
          id: 'main',
          items: [
            { id: 'dashboard', title: 'Dashboard', href: '/dashboard' },
            {
              id: 'docs',
              title: 'Documentos',
              items: [{ id: 'preview', title: 'Preview', href: '/preview' }],
            },
          ],
        },
      ],
    });

    expect(nav.flatHrefs()).toEqual(['/dashboard', '/preview']);
    expect(nav.findByHref('/preview')?.id).toBe('preview');
    expect(nav.findByHref('/missing')).toBeNull();
  });
});
