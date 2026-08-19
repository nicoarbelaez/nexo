import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from 'lucide-react';
import type { ChevronProps } from 'react-day-picker';

import { cn } from '@/lib/utils';

export function CalendarChevron({
  className,
  orientation,
  size = 16,
}: ChevronProps) {
  const Icon =
    orientation === 'left'
      ? ChevronLeftIcon
      : orientation === 'right'
        ? ChevronRightIcon
        : ChevronDownIcon;

  return <Icon className={cn('text-foreground', className)} size={size} />;
}
