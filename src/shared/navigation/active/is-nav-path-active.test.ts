import { describe, expect, it } from 'vitest';

import { isNavPathActive } from '@/shared/navigation/active/is-nav-path-active';

describe('isNavPathActive', () => {
  it('matches exact pathname when match is exact', () => {
    expect(isNavPathActive('/dashboard', '/dashboard', { match: 'exact' })).toBe(true);
    expect(isNavPathActive('/dashboard/settings', '/dashboard', { match: 'exact' })).toBe(false);
  });

  it('matches pathname prefix by default (nested routes)', () => {
    expect(isNavPathActive('/invoices/42', '/invoices')).toBe(true);
    expect(isNavPathActive('/invoices', '/invoices')).toBe(true);
    expect(isNavPathActive('/invoice', '/invoices')).toBe(false);
    expect(isNavPathActive('/dashboard', '/invoices')).toBe(false);
  });

  it('treats root href as exact-only to avoid activating everything', () => {
    expect(isNavPathActive('/', '/', { match: 'prefix' })).toBe(true);
    expect(isNavPathActive('/dashboard', '/', { match: 'prefix' })).toBe(false);
  });

  it('ignores trailing slashes when comparing', () => {
    expect(isNavPathActive('/dashboard/', '/dashboard')).toBe(true);
    expect(isNavPathActive('/dashboard', '/dashboard/')).toBe(true);
  });

  it('ignores query string and hash on the current path', () => {
    expect(isNavPathActive('/preview?type=quote', '/preview')).toBe(true);
    expect(isNavPathActive('/preview#top', '/preview')).toBe(true);
  });
});
