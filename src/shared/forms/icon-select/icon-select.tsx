'use client';

import { CircleDashedIcon } from 'lucide-react';

import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from '@/components/ui/combobox';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { ICON_OPTIONS } from '@/shared/forms/icon-select/icon-options';
import { resolveIcon } from '@/modules/pdf/utils/resolve-icon';

type IconSelectProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  /** Accessible name for the trigger (default: card icon). */
  ariaLabel?: string;
  tooltip?: string;
  /** Merged onto the trigger — e.g. to top-align it next to a multi-line control. */
  className?: string;
};

type IconOption = { value: string | null; label: string };

const NO_ICON_OPTION: IconOption = { value: null, label: 'Sin icono' };

/** Searchable set — excludes "Sin icono", which is pinned above the list. */
const iconOptionItems: IconOption[] = ICON_OPTIONS.map((option) => ({
  value: option.value,
  label: option.label,
}));

function EmptyIconPlaceholder({ className }: { className?: string }) {
  return <CircleDashedIcon className={className} aria-hidden />;
}

export function IconSelect({
  id,
  value,
  onChange,
  invalid,
  ariaLabel = 'Icono de la card',
  tooltip = 'Ícono de la card',
  className,
}: IconSelectProps) {
  const selected = iconOptionItems.find((item) => item.value === (value || null)) ?? NO_ICON_OPTION;

  return (
    <Combobox
      items={iconOptionItems}
      value={selected}
      onValueChange={(next: IconOption | null) => onChange(next?.value ?? '')}
      isItemEqualToValue={(a: IconOption, b: IconOption) => a.value === b.value}
      autoHighlight
    >
      <Tooltip>
        <TooltipTrigger
          render={
            <ComboboxTrigger
              variant="ghost"
              id={id}
              aria-label={ariaLabel}
              aria-invalid={invalid || undefined}
              className={cn('shrink-0 [&>svg:last-child]:hidden!', className)}
            >
              {selected.value ? (
                <span className="text-primary" aria-hidden>
                  {resolveIcon(selected.value, { size: 18 })}
                </span>
              ) : (
                <EmptyIconPlaceholder className="text-muted-foreground size-4" />
              )}
            </ComboboxTrigger>
          }
        />
        <TooltipContent>{tooltip}</TooltipContent>
      </Tooltip>

      <ComboboxContent className="w-auto max-w-none min-w-48">
        <ComboboxInput showTrigger={false} placeholder="Buscar ícono…" className="mb-1" />
        <ComboboxList className="max-h-60">
          <ComboboxItem value={NO_ICON_OPTION}>
            <span className="text-muted-foreground flex items-center gap-2">
              <EmptyIconPlaceholder className="size-4" />
              Sin icono
            </span>
          </ComboboxItem>
          <Separator className="my-1" />
          <ComboboxEmpty>Sin resultados.</ComboboxEmpty>
          <ComboboxCollection>
            {(item: IconOption) => (
              <ComboboxItem key={item.value} value={item}>
                <span className="flex items-center gap-2">
                  <span className="text-foreground" aria-hidden>
                    {resolveIcon(item.value as string, { size: 16 })}
                  </span>
                  {item.label}
                </span>
              </ComboboxItem>
            )}
          </ComboboxCollection>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
