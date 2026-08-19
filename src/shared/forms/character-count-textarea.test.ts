import { describe, expect, it } from 'vitest';

/** Soft-limit counter math used by CharacterCountTextarea. */
function counterState(length: number, maxChars: number) {
  const remaining = maxChars - length;
  return {
    remaining,
    isOver: remaining < 0,
    isNearLimit: remaining >= 0 && remaining <= Math.max(20, Math.floor(maxChars * 0.05)),
  };
}

describe('character count soft limit', () => {
  it('warns when over without clamping length', () => {
    const state = counterState(120, 100);
    expect(state.isOver).toBe(true);
    expect(state.remaining).toBe(-20);
  });

  it('marks near-limit before overflow', () => {
    expect(counterState(90, 100).isNearLimit).toBe(true);
    expect(counterState(50, 100).isNearLimit).toBe(false);
  });
});
