import { describe, expect, it } from 'vitest';

import { ICON_KEYS, ICON_OPTIONS, isIconKey } from '@/shared/forms/icon-select/icon-options';

describe('icon options', () => {
  it('matches the PDF CUSTOM_MAP allowlist size', () => {
    expect(ICON_KEYS).toHaveLength(20);
    expect(ICON_OPTIONS).toHaveLength(20);
    expect(isIconKey('bot')).toBe(true);
    expect(isIconKey('nope')).toBe(false);
  });
});
