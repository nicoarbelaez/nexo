import { describe, expect, it } from 'vitest';

import {
  popoverElevationClass,
  popoverInFlowGuardClass,
  popoverPositionMethod,
} from '@/components/ui/popover-elevation';

describe('popoverElevationClass', () => {
  it('uses Roster shadow-md plus hairline ring', () => {
    expect(popoverElevationClass).toContain('shadow-md');
    expect(popoverElevationClass).toContain('ring-1 ring-foreground/10');
  });
});

describe('popoverPositionMethod', () => {
  it('uses fixed so the popup does not reflow overflow/scroll ancestors', () => {
    expect(popoverPositionMethod).toBe('fixed');
  });
});

describe('popoverInFlowGuardClass', () => {
  it('takes Base UI focus guards out of document flow', () => {
    expect(popoverInFlowGuardClass).toContain('relative');
    expect(popoverInFlowGuardClass).toContain(
      '[&>[data-base-ui-focus-guard]]:absolute',
    );
  });
});
