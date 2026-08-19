'use client';

import { useState } from 'react';
import { es } from 'date-fns/locale';
import type { Matcher } from 'react-day-picker';

import {
  applyCalendarPreset,
  CALENDAR_PRESETS,
  isCalendarPresetEnabled,
} from '@/components/ui/calendar/calendar-presets';
import { Calendar } from '@/components/ui/calendar/calendar';
import {
  calendarWithPresetsButtonClassName,
  calendarWithPresetsCardClassName,
  calendarWithPresetsFooterClassName,
  calendarWithPresetsMonthClassName,
} from '@/components/ui/calendar/calendar-with-presets-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type CalendarWithPresetsProps = {
  date: Date | undefined;
  onSelect: (date: Date | undefined) => void;
  baseDate?: Date;
  disabled?: Matcher | Matcher[];
  enabledPresetDays?: ReadonlyArray<number>;
  className?: string;
};

function monthOf(value: Date): Date {
  return new Date(value.getFullYear(), value.getMonth(), 1);
}

export function CalendarWithPresets({
  date,
  onSelect,
  baseDate,
  disabled,
  enabledPresetDays,
  className,
}: CalendarWithPresetsProps) {
  const [currentMonth, setCurrentMonth] = useState(
    () => monthOf(date ?? baseDate ?? new Date()),
  );

  function selectDate(next: Date) {
    onSelect(next);
    setCurrentMonth(monthOf(next));
  }

  return (
    <Card className={cn(calendarWithPresetsCardClassName, className)} size="sm">
      <CardContent>
        <Calendar
          locale={es}
          mode="single"
          selected={date}
          onSelect={(next) => {
            if (next) selectDate(next);
          }}
          month={currentMonth}
          onMonthChange={setCurrentMonth}
          fixedWeeks
          disabled={disabled}
          className={calendarWithPresetsMonthClassName}
        />
      </CardContent>
      <CardFooter className={calendarWithPresetsFooterClassName}>
        {CALENDAR_PRESETS.map((preset) => (
          <Button
            key={preset.id}
            type="button"
            variant="outline"
            size="sm"
            className={calendarWithPresetsButtonClassName}
            disabled={!isCalendarPresetEnabled(preset.days, enabledPresetDays)}
            onClick={() =>
              selectDate(
                applyCalendarPreset(preset.days, baseDate ?? new Date()),
              )
            }
          >
            {preset.label}
          </Button>
        ))}
      </CardFooter>
    </Card>
  );
}
