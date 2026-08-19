'use client';

import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import type { Matcher } from 'react-day-picker';

import { CalendarWithPresets } from '@/components/ui/calendar/calendar-with-presets';
import { Button } from '@/components/ui/button';
import { popoverInFlowGuardClass } from '@/components/ui/popover-elevation';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

type DatePickerFieldProps = {
  id: string;
  name?: string;
  value: string;
  onChange: (isoDate: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  required?: boolean;
  invalid?: boolean;
  disabled?: Matcher | Matcher[];
  enabledPresetDays?: ReadonlyArray<number>;
  baseDate?: Date;
};

function parseIsoDate(value: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const parsed = parseISO(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export function DatePickerField({
  id,
  name,
  value,
  onChange,
  onBlur,
  placeholder = 'Elegir fecha',
  required,
  invalid,
  disabled,
  enabledPresetDays,
  baseDate,
}: DatePickerFieldProps) {
  const selected = parseIsoDate(value);
  const [open, setOpen] = useState(false);

  return (
    <div className={popoverInFlowGuardClass}>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) onBlur?.();
        }}
      >
        <PopoverTrigger
          render={
            <Button
              type="button"
              id={id}
              name={name}
              variant="outline"
              aria-invalid={invalid || undefined}
              aria-required={required || undefined}
              className={cn(
                'min-h-11 w-full justify-start font-normal',
                !selected && 'text-muted-foreground',
              )}
            >
              <CalendarIcon className="size-4" aria-hidden />
              {selected ? format(selected, 'PPP', { locale: es }) : placeholder}
            </Button>
          }
        />
        <PopoverContent className="w-auto p-0" align="start">
          <CalendarWithPresets
            date={selected}
            baseDate={baseDate}
            disabled={disabled}
            enabledPresetDays={enabledPresetDays}
            onSelect={(next) => {
              if (!next) return;
              onChange(format(next, 'yyyy-MM-dd'));
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
