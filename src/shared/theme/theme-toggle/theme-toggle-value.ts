export type ThemeSelection = 'light' | 'dark' | 'system';

export type ResolvedTheme = 'light' | 'dark';

/** Selected chip while the OS theme is still in effect. */
export function resolveThemeToggleValue(
  effective: ThemeSelection,
  resolved: ResolvedTheme,
): ResolvedTheme {
  return effective === 'system' ? resolved : effective;
}

/** Maps ToggleGroup onValueChange to light/dark. Empty = user re-pressed the active item. */
export function parseThemeToggleValue(values: readonly string[]): ResolvedTheme | null {
  const next = values[0];
  return next === 'light' || next === 'dark' ? next : null;
}
