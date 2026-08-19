'use client';

import type { ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { QueryClientProvider } from '@tanstack/react-query';
import { HotkeysProvider } from '@tanstack/react-hotkeys';
import { NuqsAdapter } from 'nuqs/adapters/next/app';

import { Toaster } from '@/components/ui/toast';
import { TooltipProvider } from '@/components/ui/tooltip';
import { getQueryClient } from '@/shared/lib/query-client';
import { ThemeProvider } from '@/shared/providers/theme-provider';

const TanStackAppDevtools = dynamic(
  () => import('@/shared/providers/tanstack-devtools').then((module) => module.TanStackAppDevtools),
  { ssr: false },
);

type AppProvidersProps = {
  children: ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  const queryClient = getQueryClient();

  return (
    <ThemeProvider>
      <NuqsAdapter>
        <QueryClientProvider client={queryClient}>
          <HotkeysProvider
            defaultOptions={{
              hotkey: { preventDefault: true },
            }}
          >
            <TooltipProvider>
              <Toaster>
                {children}
                <TanStackAppDevtools />
              </Toaster>
            </TooltipProvider>
          </HotkeysProvider>
        </QueryClientProvider>
      </NuqsAdapter>
    </ThemeProvider>
  );
}
