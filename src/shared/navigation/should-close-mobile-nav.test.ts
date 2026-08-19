import { describe, expect, it } from 'vitest';

import { shouldCloseMobileNav } from '@/shared/navigation/should-close-mobile-nav';

describe('shouldCloseMobileNav', () => {
  it('closes when pathname changes while the mobile nav is open', () => {
    expect(
      shouldCloseMobileNav({
        open: true,
        previousPathname: '/dashboard',
        nextPathname: '/preview',
      }),
    ).toBe(true);
  });

  it('does not close when the pathname is unchanged', () => {
    expect(
      shouldCloseMobileNav({
        open: true,
        previousPathname: '/dashboard',
        nextPathname: '/dashboard',
      }),
    ).toBe(false);
  });

  it('does not close when the mobile nav is already closed', () => {
    expect(
      shouldCloseMobileNav({
        open: false,
        previousPathname: '/dashboard',
        nextPathname: '/preview',
      }),
    ).toBe(false);
  });

  it('treats trailing-slash-only differences as the same route', () => {
    expect(
      shouldCloseMobileNav({
        open: true,
        previousPathname: '/dashboard/',
        nextPathname: '/dashboard',
      }),
    ).toBe(false);
  });
});
