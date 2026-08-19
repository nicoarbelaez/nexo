'use client';

import { TanStackDevtools } from '@tanstack/react-devtools';
import { FormDevtoolsPanel } from '@tanstack/react-form-devtools';
import { hotkeysDevtoolsPlugin } from '@tanstack/react-hotkeys-devtools';
import { ReactQueryDevtoolsPanel } from '@tanstack/react-query-devtools';

export function TanStackAppDevtools() {
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <TanStackDevtools
      config={{ position: 'middle-right', hideUntilHover: false }}
      plugins={[
        {
          name: 'TanStack Query',
          render: <ReactQueryDevtoolsPanel />,
          defaultOpen: true,
        },
        {
          name: 'TanStack Form',
          render: <FormDevtoolsPanel />,
        },
        hotkeysDevtoolsPlugin(),
      ]}
    />
  );
}
