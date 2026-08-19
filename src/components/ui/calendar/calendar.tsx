'use client';

import type { ComponentProps } from 'react';
import { DayPicker } from 'react-day-picker';

import { CalendarChevron } from '@/components/ui/calendar/calendar-chevron';
import { calendarClassNames } from '@/components/ui/calendar/calendar-class-names';
import { CalendarDayButton } from '@/components/ui/calendar/calendar-day-button';
import { cn } from '@/lib/utils';

export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  components,
  ...props
}: ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('p-3', className)}
      classNames={{ ...calendarClassNames(), ...classNames }}
      components={{
        Chevron: CalendarChevron,
        DayButton: CalendarDayButton,
        ...components,
      }}
      {...props}
    />
  );
}
