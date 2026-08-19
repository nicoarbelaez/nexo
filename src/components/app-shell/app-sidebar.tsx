'use client';

import type { ComponentProps } from 'react';
import Link from 'next/link';

import { NavMain } from '@/components/app-shell/nav/nav-main';
import { sidebarItemTone } from '@/components/app-shell/sidebar/sidebar-item-tone';
import {
  SidebarUserMenu,
  type AppShellUser,
} from '@/components/app-shell/sidebar/sidebar-user-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { appNav } from '@/shared/navigation/app-nav';

type AppSidebarProps = ComponentProps<typeof Sidebar> & {
  user: AppShellUser;
  initialPathname?: string;
};

export function AppSidebar({
  user,
  initialPathname,
  ...props
}: AppSidebarProps) {
  const { open } = useSidebar();

  return (
    <Sidebar variant="inset" collapsible="icon" {...props}>
      {/* Brand + collapse only on desktop — mobile uses AppHeader (no double logo). */}
      <SidebarHeader className="hidden flex-row items-center justify-between gap-2 md:flex in-data-[state=collapsed]:flex-col in-data-[state=collapsed]:items-start in-data-[state=collapsed]:justify-center">
        <Link
          href={appNav.brand.href}
          aria-label={`${appNav.brand.title}, ir al inicio`}
          className="inline-flex min-h-10 items-center gap-2 rounded-md px-0.5 outline-none transition-all duration-200 ease-linear focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <span className="text-xs font-bold tracking-tight">Nx</span>
          </span>
          <span className="truncate text-sm font-medium in-data-[state=collapsed]:hidden">
            {appNav.brand.title}
          </span>
        </Link>
        <SidebarTrigger
          className="size-8 opacity-60 hover:opacity-100 [&_svg]:transition-transform [&_svg]:duration-200 in-data-[state=collapsed]:[&_svg]:rotate-180"
          aria-label={open ? 'Contraer menú' : 'Expandir menú'}
        />
      </SidebarHeader>
      <SidebarContent className={sidebarItemTone}>
        <NavMain
          sections={appNav.sections}
          initialPathname={initialPathname}
        />
      </SidebarContent>
      <SidebarFooter>
        <SidebarUserMenu user={user} />
      </SidebarFooter>
    </Sidebar>
  );
}
