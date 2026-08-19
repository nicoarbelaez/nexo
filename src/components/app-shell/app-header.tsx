'use client';

import Link from 'next/link';
import { MenuIcon, XIcon } from 'lucide-react';

import type { AppShellUser } from '@/components/app-shell/sidebar/sidebar-user-menu';
import { MobileNavCrumbs } from '@/components/app-shell/nav/nav-breadcrumb';
import { UserAvatar } from '@/components/app-shell/user-avatar';
import { Button } from '@/components/ui/button';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { useResolvedBreadcrumbs } from '@/shared/navigation/breadcrumb/use-resolved-breadcrumbs';
import { appNav } from '@/shared/navigation/app-nav';

type AppHeaderProps = {
  user: AppShellUser;
  className?: string;
  initialPathname?: string;
};

/** Fixed mobile chrome: stays above the nav sheet (INC-006). Burger ↔ X. */
export function AppHeader({
  user,
  className,
  initialPathname = '/',
}: AppHeaderProps) {
  const { openMobile, toggleSidebar } = useSidebar();
  const crumbs = useResolvedBreadcrumbs(initialPathname);

  return (
    <header
      data-slot="app-header"
      className={cn(
        'relative fixed inset-x-0 top-0 z-60 flex h-(--header-height) items-center gap-2 border-b border-border bg-background px-3 md:hidden',
        className,
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="relative z-10 shrink-0"
        aria-label={openMobile ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={openMobile}
        onClick={toggleSidebar}
      >
        <MenuIcon
          aria-hidden
          className={cn(
            'size-5 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none',
            openMobile
              ? 'scale-75 rotate-90 opacity-0'
              : 'scale-100 rotate-0 opacity-100',
          )}
        />
        <XIcon
          aria-hidden
          className={cn(
            'absolute size-5 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none',
            openMobile
              ? 'scale-100 rotate-0 opacity-100'
              : 'scale-75 -rotate-90 opacity-0',
          )}
        />
      </Button>

      <Link
        href={appNav.brand.href}
        className="z-10 flex shrink-0 items-center gap-2 rounded-md focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <span className="text-xs font-bold tracking-tight">Nx</span>
        </span>
        <span className="sr-only">{appNav.brand.title}</span>
      </Link>

      <MobileNavCrumbs crumbs={crumbs} />

      <UserAvatar user={user} className="z-10 ml-auto size-9 shrink-0" />
    </header>
  );
}
