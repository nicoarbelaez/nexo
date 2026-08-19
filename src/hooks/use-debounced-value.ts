'use client';

import { useEffect, useState } from 'react';

/**
 * Trails `value` by `delayMs`, resetting the timer on every change.
 *
 * Used to keep keystrokes out of the URL and off the network: the input stays
 * fully controlled and instant, while the debounced value is what drives the
 * query key (AGENTS.md §1g).
 */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timeout);
  }, [value, delayMs]);

  return debounced;
}
