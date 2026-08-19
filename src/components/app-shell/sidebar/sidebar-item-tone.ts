/** Roster nav: idle /80 + icon 60%; hover no fill; active raised bg-background chip. Light=dark classes. */
export const sidebarItemTone = [
  '[&_[data-slot=sidebar-menu-button]]:border',
  '[&_[data-slot=sidebar-menu-button]]:border-transparent',
  '[&_[data-slot=sidebar-menu-button]]:text-sidebar-foreground/80',
  '[&_[data-slot=sidebar-menu-button]>svg]:opacity-60',
  '[&_[data-slot=sidebar-menu-button]:hover]:bg-transparent!',
  '[&_[data-slot=sidebar-menu-button]:hover]:text-foreground',
  '[&_[data-slot=sidebar-menu-button]:hover>svg]:opacity-100',
  '[&_[data-slot=sidebar-menu-button][data-active]]:bg-background!',
  '[&_[data-slot=sidebar-menu-button][data-active]]:text-foreground',
  '[&_[data-slot=sidebar-menu-button][data-active]]:border-border/60!',
  '[&_[data-slot=sidebar-menu-button][data-active]]:shadow-xs!',
  '[&_[data-slot=sidebar-menu-button][data-active]]:shadow-black/5!',
  '[&_[data-slot=sidebar-menu-button][data-active]:hover]:bg-background!',
  '[&_[data-slot=sidebar-menu-button][data-active]>svg]:text-primary',
  '[&_[data-slot=sidebar-menu-button][data-active]>svg]:opacity-100',
].join(' ');
