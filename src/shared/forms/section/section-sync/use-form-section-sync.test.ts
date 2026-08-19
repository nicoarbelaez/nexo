// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useForm } from '@tanstack/react-form';

import { useFormSectionSync } from '@/shared/forms/section/section-sync/use-form-section-sync';

function useHarness(options: {
  fromField: (value: number) => number[];
  toField: (state: number[], current: number) => number;
  normalize?: (next: number[]) => number[];
}) {
  const form = useForm({ defaultValues: { count: 5 } });
  const sync = useFormSectionSync<number[], number>({
    form,
    field: 'count',
    ...options,
  });
  return { form, sync };
}

describe('useFormSectionSync', () => {
  it('initializes local state from the field value via fromField, lazily and once', () => {
    const fromField = vi.fn((value: number) => [value]);
    const { result, rerender } = renderHook(() =>
      useHarness({ fromField, toField: (state) => state.length }),
    );

    expect(result.current.sync.state).toEqual([5]);
    expect(fromField).toHaveBeenCalledTimes(1);

    rerender();
    rerender();

    // Re-renders must NOT call fromField again — init is lazy and happens once.
    expect(fromField).toHaveBeenCalledTimes(1);
  });

  it('does not apply normalize during initialization', () => {
    const normalize = vi.fn((next: number[]) => next.slice(0, 1));
    renderHook(() =>
      useHarness({
        fromField: (value) => [value, value],
        toField: (state) => state.length,
        normalize,
      }),
    );

    expect(normalize).not.toHaveBeenCalled();
  });

  it('commit applies normalize before writing, and toField receives normalized state', () => {
    const { result } = renderHook(() =>
      useHarness({
        fromField: (value) => [value],
        toField: (state, current) => current + state.length,
        normalize: (next) => next.slice(0, 2),
      }),
    );

    act(() => {
      result.current.sync.commit([1, 2, 3, 4]);
    });

    // normalize caps to 2 items -> state.length === 2
    expect(result.current.sync.state).toEqual([1, 2]);
    // toField(normalized, current=5) -> 5 + 2 = 7
    expect(result.current.form.getFieldValue('count')).toBe(7);
  });

  it('toField receives the CURRENT field value, not the value captured at init time', () => {
    const { result } = renderHook(() =>
      useHarness({
        fromField: (value) => [value],
        toField: (_state, current) => current,
      }),
    );

    // Field value changes externally after init, before any commit.
    act(() => {
      result.current.form.setFieldValue('count', 999);
    });

    act(() => {
      result.current.sync.commit([1]);
    });

    expect(result.current.form.getFieldValue('count')).toBe(999);
  });
});
