import { describe, expect, it } from 'vitest';

import { getCollapsibleMotion } from '@/shared/navigation/collapsible-motion';

describe('getCollapsibleMotion', () => {
  it('returns enter/exit durations suitable for sidebar dropdowns', () => {
    const motion = getCollapsibleMotion();

    expect(motion.enterMs).toBeGreaterThanOrEqual(150);
    expect(motion.enterMs).toBeLessThanOrEqual(300);
    expect(motion.exitMs).toBeLessThan(motion.enterMs);
    expect(motion.easing).toMatch(/ease/i);
  });

  it('disables transform animation when reduced motion is preferred', () => {
    expect(getCollapsibleMotion({ prefersReducedMotion: true })).toEqual({
      enterMs: 0,
      exitMs: 0,
      easing: 'linear',
      animateHeight: false,
    });
  });

  it('animates height + opacity by default for dropdown expand/collapse', () => {
    expect(getCollapsibleMotion().animateHeight).toBe(true);
  });
});
