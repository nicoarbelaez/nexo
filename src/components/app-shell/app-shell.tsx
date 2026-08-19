'use client';

import type { CSSProperties, ReactNode } from 'react';

import { AppHeader } from '@/components/app-shell/app-header';
import { AppInsetHeader } from '@/components/app-shell/app-inset-header';
import { AppSidebar } from '@/components/app-shell/app-sidebar';
import { CloseMobileNavOnNavigate } from '@/components/app-shell/close-mobile-nav-on-navigate';
import type { AppShellUser } from '@/components/app-shell/sidebar/sidebar-user-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { PageContent } from '@/shared/page/page-content/page-content';

type AppShellProps = {
  user: AppShellUser;
  children: ReactNode;
  defaultOpen?: boolean;
  initialPathname?: string;
};

export function AppShell({
  user,
  children,
  defaultOpen = true,
  initialPathname = '/',
}: AppShellProps) {
  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      className="h-dvh overflow-hidden [--sidebar-border:transparent]"
      style={
        {
          '--sidebar-width': '260px',
          '--sidebar-width-icon': '3rem',
          '--header-height': '50px',
        } as CSSProperties
      }
    >
      <CloseMobileNavOnNavigate />
      <AppHeader user={user} initialPathname={initialPathname} />
      <AppSidebar user={user} initialPathname={initialPathname} />
      <SidebarInset className="ml-0! flex min-h-0 flex-col overflow-hidden pt-(--header-height) md:pt-0">
        <AppInsetHeader initialPathname={initialPathname} />
        <div
          data-slot="app-inset-scroll"
          className="min-h-0 flex-1 overflow-hidden"
        >
          <ScrollArea className="h-full">
            <PageContent variant="full">{children}</PageContent>
          </ScrollArea>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
