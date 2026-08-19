import { describe, expect, it } from 'vitest';

import { inputChromeClassName } from '@/components/ui/input';

describe('inputChromeClassName', () => {
  it('does not underline by default', () => {
    const classes = inputChromeClassName({ variant: 'default' });
    expect(classes).toContain('rounded-lg');
    expect(classes).toContain('border-input');
    expect(classes).not.toContain('border-b-input');
    expect(classes).not.toContain('border-solid');
  });

  it('keeps only the bottom border when underline is true', () => {
    const classes = inputChromeClassName({
      variant: 'default',
      underline: true,
    });
    expect(classes).toContain('border-x-0');
    expect(classes).toContain('border-t-0');
    expect(classes).toContain('border-b');
    expect(classes).toContain('border-solid');
    expect(classes).toContain('border-b-input');
    expect(classes).toContain('rounded-none');
    expect(classes).toContain('focus-visible:ring-0');
  });

  it('uses focus-within on asWrap chrome', () => {
    const classes = inputChromeClassName({
      variant: 'default',
      asWrap: true,
    });
    expect(classes).toContain('flex');
    expect(classes).toContain('focus-within:border-ring');
  });

  it('composes ghost + underline: bottom border only, no box', () => {
    const classes = inputChromeClassName({
      variant: 'ghost',
      underline: true,
    });
    expect(classes).toContain('border-solid');
    expect(classes).toContain('border-b');
    expect(classes).toContain('border-b-input');
    expect(classes).toContain('border-x-0');
    expect(classes).toContain('border-t-0');
    expect(classes).not.toContain('rounded-lg');
    expect(classes).not.toContain('focus-visible:ring-3');
  });
});
