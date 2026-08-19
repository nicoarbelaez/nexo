import { describe, expect, it } from 'vitest';

import {
  parseThemeToggleValue,
  resolveThemeToggleValue,
} from '@/shared/theme/theme-toggle/theme-toggle-value';

describe('resolveThemeToggleValue', () => {
  it('mirrors the resolved OS theme while still on system', () => {
    expect(resolveThemeToggleValue('system', 'dark')).toBe('dark');
    expect(resolveThemeToggleValue('system', 'light')).toBe('light');
  });

  it('keeps an explicit light or dark choice', () => {
    expect(resolveThemeToggleValue('light', 'dark')).toBe('light');
    expect(resolveThemeToggleValue('dark', 'light')).toBe('dark');
  });
});

describe('parseThemeToggleValue', () => {
  it('accepts a single light or dark selection', () => {
    expect(parseThemeToggleValue(['light'])).toBe('light');
    expect(parseThemeToggleValue(['dark'])).toBe('dark');
  });

  it('ignores empty or unknown values so the group cannot clear', () => {
    expect(parseThemeToggleValue([])).toBeNull();
    expect(parseThemeToggleValue(['system'])).toBeNull();
  });
});
