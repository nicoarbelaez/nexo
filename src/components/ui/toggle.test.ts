import { describe, expect, it } from 'vitest';

import { toggleVariants } from '@/components/ui/toggle';

describe('toggleVariants', () => {
  it('uses control-height on the default size so callers do not patch h-*', () => {
    const classes = toggleVariants({ size: 'default' });

    expect(classes).toContain('h-(--control-height)');
    expect(classes).not.toContain('h-8');
  });

  it('keeps icon size on the control-height token like Button', () => {
    expect(toggleVariants({ size: 'icon' })).toContain('size-(--control-height)');
    expect(toggleVariants({ size: 'icon' })).not.toContain('size-touch');
  });

  it('keeps compact sizes independent of the control token', () => {
    expect(toggleVariants({ size: 'sm' })).toContain('h-7');
    expect(toggleVariants({ size: 'lg' })).toContain('h-9');
    expect(toggleVariants({ size: 'icon-sm' })).toContain('size-7');
  });
});
