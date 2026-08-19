import { describe, expect, it } from 'vitest';

import { sidebarItemTone } from '@/components/app-shell/sidebar/sidebar-item-tone';

describe('sidebarItemTone', () => {
  it('matches Roster idle/hover/active recipe without dark-only classes', () => {
    expect(sidebarItemTone).toContain(
      '[&_[data-slot=sidebar-menu-button]]:text-sidebar-foreground/80',
    );
    expect(sidebarItemTone).toContain(
      '[&_[data-slot=sidebar-menu-button]>svg]:opacity-60',
    );
    expect(sidebarItemTone).toContain(
      '[&_[data-slot=sidebar-menu-button]:hover]:bg-transparent!',
    );
    expect(sidebarItemTone).toContain(
      '[&_[data-slot=sidebar-menu-button]:hover]:text-foreground',
    );
    expect(sidebarItemTone).toContain(
      '[&_[data-slot=sidebar-menu-button][data-active]]:bg-background!',
    );
    expect(sidebarItemTone).toContain(
      '[&_[data-slot=sidebar-menu-button][data-active]]:border-border/60!',
    );
    expect(sidebarItemTone).toContain(
      '[&_[data-slot=sidebar-menu-button][data-active]]:shadow-xs!',
    );
    expect(sidebarItemTone).toContain(
      '[&_[data-slot=sidebar-menu-button][data-active]]:shadow-black/5!',
    );
    expect(sidebarItemTone).toContain(
      '[&_[data-slot=sidebar-menu-button][data-active]>svg]:text-primary',
    );
    expect(sidebarItemTone).not.toContain('dark:');
  });
});
