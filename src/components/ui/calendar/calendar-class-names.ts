import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function calendarClassNames() {
  const navButton = cn(
    buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
    'z-10 size-7 shrink-0 p-0 select-none aria-disabled:opacity-50',
  );

  return {
    root: 'w-fit bg-popover text-popover-foreground [--cell-size:--spacing(8)]',
    months: 'relative flex flex-col',
    month: 'flex w-full flex-col gap-4',
    month_caption:
      'relative flex h-(--cell-size) w-full items-center justify-center',
    caption_label: 'text-sm font-medium text-foreground select-none',
    nav: 'absolute inset-x-0 top-0 flex h-(--cell-size) items-center justify-between',
    button_previous: navButton,
    button_next: navButton,
    chevron: 'size-4 text-foreground',
    month_grid: 'w-full border-collapse',
    weekdays: 'flex w-full',
    weekday:
      'text-muted-foreground w-(--cell-size) text-center text-[0.8rem] font-normal select-none',
    weeks: 'relative flex flex-col gap-0',
    week: 'flex w-full',
    day: 'group/day relative aspect-square size-(--cell-size) p-0 text-center',
    day_button: 'size-(--cell-size) w-full rounded-none',
    // Cell band connects the range; day buttons paint primary pills on ends.
    // Do not set `selected: bg-transparent` — it wins over `bg-accent` in the cascade.
    range_start: 'rounded-l-md bg-accent',
    range_middle: 'rounded-none bg-accent',
    range_end: 'rounded-r-md bg-accent',
    today:
      'text-foreground [&:not([aria-selected=true])]:rounded-md [&:not([aria-selected=true])]:bg-muted',
    outside: 'text-muted-foreground opacity-50',
    disabled: 'text-muted-foreground opacity-50',
    hidden: 'invisible',
    focused: 'relative z-10',
  };
}
