import { describe, expect, it } from 'vitest';

import { resolveLeadingIcon } from '@/shared/forms/formatted-input/input-leading-icon';

describe('input leading icon helpers', () => {
  it('resolves default icon for email only', () => {
    expect(resolveLeadingIcon('email', undefined)).not.toBeNull();
    expect(resolveLeadingIcon('password', undefined)).toBeNull();
    expect(resolveLeadingIcon('text', undefined)).toBeNull();
  });

  it('allows disabling or overriding the leading icon', () => {
    expect(resolveLeadingIcon('email', false)).toBeNull();
    expect(resolveLeadingIcon('email', 'custom')).toBe('custom');
  });
});
