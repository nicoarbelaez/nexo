/**
 * Selector for `form.Subscribe` reading per-field submit error messages.
 *
 * `validators.onSubmit` returning `{ fields: Record<path, message> }` does
 * NOT get mirrored onto `state.errorMap.onSubmit` — TanStack Form only ever
 * stores the `.form` string there (see `normalizeError`/`FormApi.js`).
 * Instead, for every key in that `fields` record — including ones that were
 * never mounted via `form.Field`, like the array-shaped `sections`, `items`,
 * `paymentPlan.rows[…]` paths this app uses — it synthesizes a field-meta
 * entry (`state.fieldMeta[path].errorMap.onSubmit`) even though the field
 * was never registered. That's the only place this data actually lives, so
 * that's what this selector reads.
 */
export function selectQuoteFormFieldErrors(state: {
  fieldMeta: Record<
    string,
    { errorMap?: { onSubmit?: unknown } } | undefined
  >;
}): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const [key, meta] of Object.entries(state.fieldMeta)) {
    const message = meta?.errorMap?.onSubmit;
    if (typeof message === 'string' && message) fields[key] = message;
  }
  return fields;
}
