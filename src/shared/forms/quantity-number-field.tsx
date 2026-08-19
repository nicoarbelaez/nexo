'use client';

import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
} from '@/components/reui/number-field';
import { inputChromeClassName } from '@/components/ui/input-chrome';
import type { InputProps } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/**
 * Presentation kind. `percent` shows a "%" placeholder when empty and
 * defaults `max` to 100. Extend this union (+ KIND_PLACEHOLDER/KIND_MAX
 * below) to add new kinds without touching call sites.
 */
export type QuantityNumberFieldKind = 'quantity' | 'percent';

const KIND_PLACEHOLDER: Record<QuantityNumberFieldKind, string | undefined> = {
  quantity: undefined,
  percent: '%',
};

const KIND_DEFAULT_MAX: Record<QuantityNumberFieldKind, number | undefined> = {
  quantity: undefined,
  percent: 100,
};

type QuantityNumberFieldBaseProps = {
  id?: string;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  'aria-label': string;
  'aria-invalid'?: boolean;
  className?: string;
  variant?: InputProps['variant'];
  /** Bottom-only border from Input chrome. Default false. */
  underline?: boolean;
  /** ReUI size; `sm` for compact controls (e.g. IVA %). */
  size?: 'sm' | 'default';
  /** Presentation kind. Default `quantity`. */
  kind?: QuantityNumberFieldKind;
};

export type QuantityNumberFieldProps =
  | (QuantityNumberFieldBaseProps & {
      /** Cleared input falls back to `min`. Default. */
      nullable?: false;
      value: number;
      onValueChange: (value: number) => void;
    })
  | (QuantityNumberFieldBaseProps & {
      /** Cleared input reports `null` instead of falling back to `min`. */
      nullable: true;
      value: number | null;
      onValueChange: (value: number | null) => void;
    });

/**
 * Quantity / percent: Input chrome as wrap, ReUI NumberFieldInput + side steppers inside.
 */
export function QuantityNumberField(props: QuantityNumberFieldProps) {
  const {
    id,
    value,
    min = 0,
    max,
    step = 1,
    disabled,
    'aria-label': ariaLabel,
    'aria-invalid': ariaInvalid,
    className,
    variant = 'default',
    underline = false,
    size = 'default',
    kind = 'quantity',
    nullable = false,
  } = props;
  const resolvedMax = max ?? KIND_DEFAULT_MAX[kind];

  return (
    <NumberField
      id={id}
      value={value}
      onValueChange={(next) => {
        if (nullable) {
          (props.onValueChange as (value: number | null) => void)(next);
        } else {
          (props.onValueChange as (value: number) => void)(next ?? min);
        }
      }}
      min={min}
      max={resolvedMax}
      step={step}
      disabled={disabled}
      size={size}
      className={cn('w-full min-w-0 items-stretch gap-0', className)}
    >
      <div
        data-slot="input"
        className={inputChromeClassName({
          variant,
          underline,
          asWrap: true,
          className: 'justify-between gap-0 p-0',
        })}
        aria-invalid={ariaInvalid || undefined}
      >
        <NumberFieldDecrement className="rounded-none border-0 bg-transparent px-0.5 shadow-none" />
        <NumberFieldInput
          aria-label={ariaLabel}
          aria-invalid={ariaInvalid || undefined}
          placeholder={KIND_PLACEHOLDER[kind]}
          className={cn(
            'h-full min-w-0 flex-1 border-0 bg-transparent px-0.5 py-0 text-right font-mono tabular-nums shadow-none outline-none focus-visible:ring-0',
          )}
        />
        <NumberFieldIncrement className="rounded-none border-0 bg-transparent px-0.5 shadow-none" />
      </div>
    </NumberField>
  );
}
