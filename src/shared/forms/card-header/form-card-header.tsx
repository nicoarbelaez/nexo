'use client';

import { useId, type ReactNode } from 'react';

import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { IconSelect } from '@/shared/forms/icon-select/icon-select';
import { FormTitleInput } from '@/shared/forms/card-header/title-input';

type FormCardHeaderProps = {
  icon: string;
  title: string;
  onIconChange: (icon: string) => void;
  onTitleChange: (title: string) => void;
  titleAriaLabel: string;
  /** Extra actions after the title (trash, drag handle, …). */
  actions?: ReactNode;
  className?: string;
  groupClassName?: string;
  titleInvalid?: boolean;
};

export function FormCardHeader({
  icon,
  title,
  onIconChange,
  onTitleChange,
  titleAriaLabel,
  actions,
  className,
  groupClassName = 'group/feature-header',
  titleInvalid,
}: FormCardHeaderProps) {
  const idPrefix = useId();

  return (
    <div className={cn('flex min-w-0 items-center gap-2', groupClassName, className)}>
      <IconSelect id={`${idPrefix}-icon`} value={icon} onChange={onIconChange} />
      <FormTitleInput
        id={`${idPrefix}-title`}
        value={title}
        onChange={onTitleChange}
        ariaLabel={titleAriaLabel}
        invalid={titleInvalid}
      />
      <Label required variant="table" className="shrink-0" />
      {actions}
    </div>
  );
}
