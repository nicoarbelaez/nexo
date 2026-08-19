export type CollapsibleMotion = {
  enterMs: number;
  exitMs: number;
  easing: string;
  animateHeight: boolean;
};

export type CollapsibleMotionOptions = {
  prefersReducedMotion?: boolean;
};

/** Timing tokens for sidebar collapsible / dropdown motion. */
export function getCollapsibleMotion(options?: CollapsibleMotionOptions): CollapsibleMotion {
  if (options?.prefersReducedMotion) {
    return {
      enterMs: 0,
      exitMs: 0,
      easing: 'linear',
      animateHeight: false,
    };
  }

  return {
    enterMs: 200,
    exitMs: 150,
    easing: 'ease-out',
    animateHeight: true,
  };
}
