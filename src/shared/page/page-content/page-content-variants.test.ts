import { describe, expect, it } from 'vitest';

import { pageContentClassName } from '@/shared/page/page-content/page-content-variants';

describe('pageContentClassName', () => {
  it('builds the global full canvas with a small margin', () => {
    const className = pageContentClassName({ variant: 'full' });

    expect(className).toContain('mx-auto');
    expect(className).toContain('w-full');
    expect(className).toContain('max-w-[96rem]');
    expect(className).toContain('flex');
    expect(className).toContain('flex-1');
    expect(className).toContain('flex-col');
    expect(className).toContain('gap-4');
    expect(className).toContain('px-4');
    expect(className).toContain('pt-4');
    expect(className).toContain('pb-4');
    expect(className).not.toContain('max-w-3xl');
  });

  it('builds the centered canvas for forms and narrow detail', () => {
    const className = pageContentClassName({ variant: 'centered' });

    expect(className).toContain('max-w-3xl');
    expect(className).toContain('mx-auto');
    expect(className).toContain('px-4');
    expect(className).toContain('pt-4');
    expect(className).not.toContain('max-w-[96rem]');
  });

  it('can drop padding when nested inside the shell canvas', () => {
    const className = pageContentClassName({
      variant: 'centered',
      padded: false,
    });

    expect(className).toContain('max-w-3xl');
    expect(className).not.toContain('px-4');
    expect(className).not.toContain('pt-4');
    expect(className).not.toContain('pb-4');
  });

  it('defaults to full + padded', () => {
    expect(pageContentClassName()).toContain('max-w-[96rem]');
    expect(pageContentClassName()).toContain('px-4');
  });
});
