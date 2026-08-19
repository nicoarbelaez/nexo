'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRightIcon } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { mergeOpenCollapsibleIds } from '@/shared/navigation/active/merge-open-collapsible-ids';
import { resolveNavActiveState } from '@/shared/navigation/active/resolve-nav-active-state';
import { getCollapsibleMotion } from '@/shared/navigation/collapsible-motion';
import type { NavItem, NavSection } from '@/shared/navigation/types';

type NavMainProps = {
  sections: NavSection[];
  /** SSR pathname so the active item is correct on first paint. */
  initialPathname?: string;
};

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia('(prefers-reduced-motion: reduce)');
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );
}

function NavCollapsibleItem({
  item,
  activeSubItemId,
  requiredOpen,
}: {
  item: NavItem;
  activeSubItemId: string | null;
  requiredOpen: boolean;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const motion = getCollapsibleMotion({ prefersReducedMotion: reducedMotion });
  const [userOpen, setUserOpen] = useState(requiredOpen);
  const open = mergeOpenCollapsibleIds(
    userOpen ? [item.id] : [],
    requiredOpen ? [item.id] : [],
  ).includes(item.id);

  return (
    <Collapsible
      open={open}
      onOpenChange={(next) => {
        if (requiredOpen && !next) return;
        setUserOpen(next);
      }}
      className="group/collapsible"
    >
      <SidebarMenuItem>
        <CollapsibleTrigger
          render={
            <SidebarMenuButton className="min-h-11 md:min-h-8" />
          }
        >
          {item.icon ? <item.icon /> : null}
          <span>{item.title}</span>
          <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90 motion-reduce:transition-none" />
        </CollapsibleTrigger>
        <CollapsibleContent
          keepMounted
          className="overflow-hidden transition-[height,opacity] ease-out data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none"
          style={{
            height: 'var(--collapsible-panel-height)',
            transitionDuration: `${motion.enterMs}ms`,
          }}
        >
          <SidebarMenuSub className="ml-0 border-l-0 px-1.5">
            {item.items?.map((sub) => (
              <SidebarMenuSubItem key={sub.id}>
                <SidebarMenuSubButton
                  isActive={activeSubItemId === sub.id}
                  className="min-h-11 md:min-h-7"
                  render={<Link href={sub.href} />}
                >
                  {sub.title}
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

export function NavMain({
  sections,
  initialPathname = '/',
}: NavMainProps) {
  const pathname = usePathname() || initialPathname;
  const active = resolveNavActiveState(sections, pathname);

  return (
    <>
      {sections.map((section) => (
        <SidebarGroup key={section.id}>
          {section.label ? (
            <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
          ) : null}
          <SidebarMenu className="gap-px">
            {section.items.map((item) => {
              if (item.items?.length) {
                return (
                  <NavCollapsibleItem
                    key={item.id}
                    item={item}
                    activeSubItemId={active.activeSubItemId}
                    requiredOpen={active.openCollapsibleIds.includes(item.id)}
                  />
                );
              }

              if (!item.href) return null;

              return (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    isActive={active.activeItemId === item.id}
                    className="min-h-11 md:min-h-8"
                    render={<Link href={item.href} />}
                  >
                    {item.icon ? <item.icon /> : null}
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      ))}
    </>
  );
}
