'use client';

import { ThemeToggle } from '@/shared/theme/theme-toggle/theme-toggle';

/** Floating theme control for auth screens (safe-area aware). */
export function ThemeToggleBubble() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-end p-4 pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6">
      <ThemeToggle />
    </div>
  );
}
