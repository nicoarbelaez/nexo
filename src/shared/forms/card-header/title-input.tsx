'use client';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type FormTitleInputProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  placeholder?: string;
  className?: string;
  invalid?: boolean;
  required?: boolean;
};

export function FormTitleInput({
  id,
  value,
  onChange,
  ariaLabel,
  placeholder = 'Título',
  className,
  invalid,
  required,
}: FormTitleInputProps) {
  return (
    <Input
      id={id}
      variant="ghost"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      aria-invalid={invalid || undefined}
      aria-required={required || undefined}
      className={cn('min-w-0 flex-1 font-semibold tracking-wide uppercase', className)}
    />
  );
}
