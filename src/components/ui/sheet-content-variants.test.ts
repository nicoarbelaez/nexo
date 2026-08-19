import { describe, expect, it } from 'vitest';

import { sheetContentVariants } from '@/components/ui/sheet-content-variants';

describe('sheetContentVariants', () => {
  it('defaults to floating right inset chrome', () => {
    const classes = sheetContentVariants();

    expect(classes).toContain('inset-y-4');
    expect(classes).toContain('right-4');
    expect(classes).toContain('rounded-xl');
    expect(classes).toContain('100svh');
    expect(classes).toContain('min(32rem');
    expect(classes).not.toContain('inset-y-0');
  });

  it('keeps flush right edge-to-edge for the mobile sidebar', () => {
    const classes = sheetContentVariants({ variant: 'flush', side: 'right' });

    expect(classes).toContain('inset-y-0');
    expect(classes).toContain('h-full');
    expect(classes).not.toContain('rounded-xl');
    expect(classes).not.toContain('inset-y-4');
  });

  it('mirrors floating left inset', () => {
    const classes = sheetContentVariants({ variant: 'floating', side: 'left' });

    expect(classes).toContain('left-4');
    expect(classes).toContain('right-auto');
    expect(classes).toContain('inset-y-4');
  });
});
