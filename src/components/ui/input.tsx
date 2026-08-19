'use client';

import * as React from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';
import type { VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group';
import {
  inputChromeClassName,
  inputVariants,
} from '@/components/ui/input-chrome';
import {
  resolveLeadingIcon,
  type LeadingIconProp,
} from '@/shared/forms/formatted-input/input-leading-icon';

type InputProps = React.ComponentProps<'input'> &
  VariantProps<typeof inputVariants> & {
    /**
     * Leading icon inside the field.
     * Default for `type="email"`: mail icon.
     * Pass `false` to disable.
     */
    leadingIcon?: LeadingIconProp;
    /** Bottom-only border; top/sides transparent. Default false. */
    underline?: boolean;
  };

function Input({
  className,
  type,
  variant,
  underline = false,
  leadingIcon,
  ...props
}: InputProps) {
  const resolvedLeadingIcon = resolveLeadingIcon(type, leadingIcon);

  if (resolvedLeadingIcon) {
    return (
      <InputGroup
        variant={variant}
        underline={underline}
        className={cn('bg-muted/60', className)}
      >
        <InputGroupAddon align="inline-start">
          <InputGroupText className="text-muted-foreground">
            {resolvedLeadingIcon}
          </InputGroupText>
        </InputGroupAddon>
        <InputGroupInput type={type} {...props} />
      </InputGroup>
    );
  }

  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={inputChromeClassName({ variant, underline, className })}
      {...props}
    />
  );
}

export { Input, inputChromeClassName, inputVariants };
export type { InputProps };
