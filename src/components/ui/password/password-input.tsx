'use client';

import * as React from 'react';
import { EyeIcon, EyeOffIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Input, type InputProps } from '@/components/ui/input';
import {
  passwordInputType,
  passwordToggleLabel,
} from '@/shared/forms/password/password-visibility';

type PasswordInputProps = Omit<InputProps, 'type'> & {
  /** Defaults to true. */
  passwordToggle?: boolean;
};

function PasswordInput({
  className,
  passwordToggle = true,
  leadingIcon = false,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = React.useState(false);

  if (!passwordToggle) {
    return (
      <Input
        type="password"
        leadingIcon={leadingIcon}
        className={className}
        {...props}
      />
    );
  }

  return (
    <div className="relative">
      <Input
        type={passwordInputType(visible)}
        leadingIcon={leadingIcon}
        className={cn('pe-11', className)}
        {...props}
      />
      <button
        type="button"
        aria-label={passwordToggleLabel(visible)}
        aria-pressed={visible}
        className="absolute inset-y-0 inset-e-0 flex h-full min-w-11 items-center justify-center rounded-e-lg text-muted-foreground transition-colors duration-200 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
        onClick={() => setVisible((current) => !current)}
      >
        {visible ? (
          <EyeOffIcon className="size-4" aria-hidden />
        ) : (
          <EyeIcon className="size-4" aria-hidden />
        )}
      </button>
    </div>
  );
}

export { PasswordInput };
export type { PasswordInputProps };
