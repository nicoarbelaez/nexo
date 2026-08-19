import { useState } from 'react';
import type { AnyFormApi } from '@tanstack/react-form';

/**
 * Generic bidirectional sync between a TanStack Form field and a section's
 * local UI-shaped state.
 *
 * `fromField` derives the initial local state from the field's current value
 * (lazy, called once on mount — NOT re-derived on every render). `commit`
 * applies `normalize` (if provided) to the next local state, persists it,
 * and writes back to the form field via `toField(normalizedState, currentFieldValue)`
 * — `currentFieldValue` is read at commit time, not captured at init time.
 */
export function useFormSectionSync<TState, TFieldValue>(options: {
  form: AnyFormApi;
  field: string;
  fromField: (value: TFieldValue) => TState;
  toField: (state: TState, current: TFieldValue) => TFieldValue;
  normalize?: (next: TState) => TState;
}): { state: TState; commit: (next: TState) => void } {
  const { form, field, fromField, toField, normalize } = options;

  const [state, setState] = useState<TState>(() =>
    fromField(form.getFieldValue(field) as TFieldValue),
  );

  function commit(next: TState) {
    const normalized = normalize ? normalize(next) : next;
    setState(normalized);
    const current = form.getFieldValue(field) as TFieldValue;
    form.setFieldValue(field, toField(normalized, current));
  }

  return { state, commit };
}
