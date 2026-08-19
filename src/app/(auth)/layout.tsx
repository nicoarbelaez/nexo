import type { ReactNode } from 'react';

import { ThemeToggleBubble } from '@/shared/theme/theme-toggle/theme-toggle-bubble';

type AuthLayoutProps = {
  children: ReactNode;
};

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="bg-background relative min-h-dvh">
      <main className="flex min-h-dvh items-center justify-center px-4 py-8 sm:px-8">
        {children}
      </main>
      <ThemeToggleBubble />
    </div>
  );
}
