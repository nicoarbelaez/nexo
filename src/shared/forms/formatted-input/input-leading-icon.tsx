import { MailIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/** `false` disables the automatic leading icon for known input types. */
export type LeadingIconProp = ReactNode | false;

export function resolveLeadingIcon(
  type: string | undefined,
  leadingIcon: LeadingIconProp | undefined,
): ReactNode | null {
  if (leadingIcon === false) {
    return null;
  }

  if (leadingIcon !== undefined) {
    return leadingIcon;
  }

  if (type === 'email') {
    return <MailIcon aria-hidden className="size-4" />;
  }

  return null;
}
