import { describe, expect, it } from 'vitest';

import { buttonVariants } from '@/components/ui/button';

describe('buttonVariants', () => {
  it('uses control-height on the default size so callers do not patch h-*', () => {
    const classes = buttonVariants({ size: 'default' });

    expect(classes).toContain('h-(--control-height)');
    expect(classes).not.toContain('h-8');
  });

  it('keeps compact sizes independent of the control token', () => {
    expect(buttonVariants({ size: 'sm' })).toContain('h-7');
    expect(buttonVariants({ size: 'icon-sm' })).toContain('size-7');
  });
});
