import { describe, expect, it } from 'vitest';

import { appNav } from '@/shared/navigation/app-nav';

describe('appNav information architecture', () => {
  it('groups daily work vs tools and uses product copy', () => {
    expect(appNav.sections.map((section) => section.id)).toEqual(['trabajo', 'herramientas']);
    expect(appNav.sections[0]?.label).toBe('Trabajo');
    expect(appNav.sections[1]?.label).toBe('Herramientas');

    expect(appNav.sections[0]?.items.map((item) => item.id)).toEqual([
      'dashboard',
      'clients',
      'quotes',
      'suppliers',
      'payments',
    ]);
    expect(appNav.findByHref('/dashboard')?.title).toBe('Inicio');
    expect(appNav.findByHref('/preview')?.title).toBe('Vista previa');
    expect(appNav.findByHref('/clients')).toMatchObject({
      title: 'Clientes',
      description: 'Gestiona contactos para cotizaciones y cobros.',
    });
    expect(appNav.findByHref('/suppliers')).toMatchObject({
      title: 'Proveedores',
    });
    expect(appNav.findByHref('/payments')).toMatchObject({
      title: 'Pagos',
    });
  });
});
