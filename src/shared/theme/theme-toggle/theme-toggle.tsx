'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { MoonIcon, SunIcon } from 'lucide-react';

import {
  ThemeToggler as ThemeTogglerPrimitive,
  type Resolved,
  type ThemeSelection,
} from '@/components/animate-ui/primitives/effects/theme-toggler';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import {
  parseThemeToggleValue,
  resolveThemeToggleValue,
} from '@/shared/theme/theme-toggle/theme-toggle-value';

const emptySubscribe = () => () => undefined;

const THEME_TOGGLE_GROUP_SIZE = {
  default: 'icon',
  sm: 'icon-sm',
} as const;

export type ThemeToggleSize = keyof typeof THEME_TOGGLE_GROUP_SIZE;

export const THEME_TOGGLE_FRAME_CLASS =
  'pointer-events-auto rounded-lg border border-border bg-card/95 p-0.5 text-card-foreground shadow-md backdrop-blur-sm supports-backdrop-filter:bg-card/80';

type ThemeToggleProps = {
  className?: string;
  size?: ThemeToggleSize;
  /** Animate-ui wipe direction. */
  direction?: 'ltr' | 'rtl' | 'btt' | 'ttb';
};

/** App theme toggle (light / dark). Reuse everywhere — never fork per feature. */
export function ThemeToggle({ className, size = 'default', direction = 'btt' }: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  if (!mounted) {
    return <span aria-hidden className={cn(THEME_TOGGLE_FRAME_CLASS, 'inline-flex', className)} />;
  }

  return (
    <ThemeTogglerPrimitive
      theme={(theme as ThemeSelection | undefined) ?? 'system'}
      resolvedTheme={(resolvedTheme as Resolved | undefined) ?? 'light'}
      setTheme={setTheme}
      direction={direction}
    >
      {({ effective, resolved, toggleTheme }) => (
        <div className={cn(THEME_TOGGLE_FRAME_CLASS, className)}>
          <ToggleGroup
            variant="outline"
            size={THEME_TOGGLE_GROUP_SIZE[size]}
            value={[resolveThemeToggleValue(effective, resolved)]}
            onValueChange={(values) => {
              const next = parseThemeToggleValue(values);
              if (next) {
                toggleTheme(next);
              }
            }}
            data-slot="theme-toggle"
            aria-label="Tema"
          >
            <ToggleGroupItem value="light" aria-label="Modo claro">
              <SunIcon aria-hidden />
            </ToggleGroupItem>
            <ToggleGroupItem value="dark" aria-label="Modo oscuro">
              <MoonIcon aria-hidden />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      )}
    </ThemeTogglerPrimitive>
  );
}
