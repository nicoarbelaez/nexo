import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { THEME_TOGGLE_FRAME_CLASS } from '@/shared/theme/theme-toggle/theme-toggle';

function readSrc(relativePath: string) {
  return readFileSync(resolve(process.cwd(), relativePath), 'utf8');
}

describe('ThemeToggle ReUI outline group', () => {
  const source = readSrc('src/shared/theme/theme-toggle/theme-toggle.tsx');

  it('uses an outline ToggleGroup with sun and moon only', () => {
    expect(source).toContain('ToggleGroup');
    expect(source).toContain('ToggleGroupItem');
    expect(source).toContain('variant="outline"');
    expect(source).toContain('SunIcon');
    expect(source).toContain('MoonIcon');
  });

  it('is icon-only and has no system option', () => {
    expect(source).not.toContain('MonitorIcon');
    expect(source).not.toMatch(/>\s*Light\s*</);
    expect(source).not.toMatch(/>\s*Dark\s*</);
    expect(source).not.toMatch(/>\s*System\s*</);
    expect(source).not.toContain('value="system"');
    expect(source).not.toContain("value='system'");
  });

  it('labels icon-only items for screen readers', () => {
    expect(source).toContain('aria-label="Modo claro"');
    expect(source).toContain('aria-label="Modo oscuro"');
  });

  it('owns the card chrome so every caller shares the same frame', () => {
    expect(THEME_TOGGLE_FRAME_CLASS).toContain('border-border');
    expect(THEME_TOGGLE_FRAME_CLASS).toContain('bg-card/95');
    expect(THEME_TOGGLE_FRAME_CLASS).toContain('shadow-md');
    expect(THEME_TOGGLE_FRAME_CLASS).toContain('backdrop-blur-sm');
    expect(source).toContain('THEME_TOGGLE_FRAME_CLASS');
  });

  it('does not patch magic height or width on the feature', () => {
    expect(source).not.toContain('h-11');
    expect(source).not.toContain('w-24');
    expect(source).not.toContain('size-touch');
  });
});

describe('ThemeToggle callers reuse the shared frame', () => {
  it('keeps auth bubble as positioning only', () => {
    const source = readSrc('src/shared/theme/theme-toggle/theme-toggle-bubble.tsx');

    expect(source).toContain('<ThemeToggle');
    expect(source).not.toContain('bg-card/95');
    expect(source).not.toContain('THEME_TOGGLE_FRAME_CLASS');
  });

  it('uses the compact size in the sidebar account menu', () => {
    const source = readSrc('src/components/app-shell/sidebar/sidebar-user-menu.tsx');

    expect(source).toContain('<ThemeToggle');
    expect(source).toContain('size="sm"');
    expect(source).not.toContain('bg-card/95');
  });
});
