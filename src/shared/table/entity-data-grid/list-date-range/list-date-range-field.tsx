'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { DateRange } from 'react-day-picker';

import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import {
  fromIsoDate,
  toIsoDate,
} from '@/shared/table/entity-data-grid/list-date-range/list-date-range-iso';
import {
  LIST_DATE_RANGE_PRESETS,
  matchingPresetId,
  presetRange,
} from '@/shared/table/entity-data-grid/list-date-range/list-date-range-presets';

type ListDateRangeFieldProps = {
  values: unknown[];
  onChange: (values: string[]) => void;
};

export function ListDateRangeField({ values, onChange }: ListDateRangeFieldProps) {
  const today = new Date();
  const selected: DateRange = {
    from: fromIsoDate(typeof values[0] === 'string' ? values[0] : ''),
    to: fromIsoDate(typeof values[1] === 'string' ? values[1] : ''),
  };
  const [month, setMonth] = useState(selected.to ?? selected.from ?? today);
  const activePreset = matchingPresetId(selected, today);
  const label =
    selected.from && selected.to
      ? `${format(selected.from, 'dd/MM/yyyy')} – ${format(selected.to, 'dd/MM/yyyy')}`
      : 'Elegir fechas';

  return (
    <Popover>
      <PopoverTrigger>
        <span className="block max-w-full truncate">{label}</span>
      </PopoverTrigger>
      <PopoverContent className="z-80 w-auto p-0" align="start">
        <div className="flex max-sm:flex-col">
          <div className="relative py-4 max-sm:order-1 max-sm:border-t sm:w-40 sm:min-w-40">
            <div className="h-full sm:border-e">
              <div className="flex flex-col px-2">
                {LIST_DATE_RANGE_PRESETS.map((preset) => (
                  <Button
                    key={preset.id}
                    type="button"
                    size="sm"
                    variant="ghost"
                    title={preset.label}
                    className={cn(
                      'h-auto min-h-8 w-full justify-start px-2 py-1.5 text-left whitespace-normal',
                      activePreset === preset.id && 'bg-accent',
                    )}
                    onClick={() => {
                      const next = presetRange(preset.id);
                      setMonth(next.to ?? today);
                      onChange([toIsoDate(next.from), toIsoDate(next.to)]);
                    }}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          <Calendar
            locale={es}
            autoFocus
            disabled={[{ after: today }]}
            mode="range"
            month={month}
            onMonthChange={setMonth}
            showOutsideDays={false}
            selected={selected}
            onSelect={(next) => {
              if (!next) return;
              onChange([toIsoDate(next.from), toIsoDate(next.to)]);
            }}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
