'use client';

import type { ReactNode } from 'react';

import {
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from '@/components/reui/frame';
import { cn } from '@/lib/utils';
import { formSectionPanelClassName } from '@/shared/forms/section/form-section/form-section-panel';

type FormSectionProps = {
  title: ReactNode;
  description?: string;
  children: ReactNode;
  className?: string;
  /** Optional action on the header row (e.g. + Agregar). */
  action?: ReactNode;
};

export function FormSection({ title, description, children, className, action }: FormSectionProps) {
  return (
    <Frame spacing="sm" stacked className={cn('w-full', className)}>
      <FrameHeader className="flex-row items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-0.5">
          <FrameTitle className="min-w-0">{title}</FrameTitle>
          {description ? <FrameDescription>{description}</FrameDescription> : null}
        </div>
        {action}
      </FrameHeader>
      <FramePanel className={formSectionPanelClassName}>{children}</FramePanel>
    </Frame>
  );
}
