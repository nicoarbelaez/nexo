import { describe, expect, it } from 'vitest';
import { UsersIcon } from 'lucide-react';

import { navIconForHref } from '@/shared/navigation/nav-icon-for-href';

describe('navIconForHref', () => {
  it('returns the sidebar icon for a registered href', () => {
    expect(navIconForHref('/clients')).toBe(UsersIcon);
  });

  it('returns undefined for unknown hrefs', () => {
    expect(navIconForHref('/unknown')).toBeUndefined();
  });
});
