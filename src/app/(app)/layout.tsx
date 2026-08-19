import type { ReactNode } from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { AppShell } from '@/components/app-shell/app-shell';
import { AUTH_SIGN_IN_PATH } from '@/modules/auth/constants/auth';
import { resolveAppSessionGate } from '@/modules/auth/lib/session-gate/resolve-app-session-gate';
import { auth } from '@/modules/auth/services/auth';

type AppLayoutProps = {
  children: ReactNode;
};

export default async function AppLayout({ children }: AppLayoutProps) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const gate = resolveAppSessionGate(session);
  if (gate.type === 'redirect') {
    redirect(gate.location);
  }
  if (!session) {
    redirect(AUTH_SIGN_IN_PATH);
  }

  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get('sidebar_state')?.value !== 'false';
  const headerList = await headers();
  const initialPathname = headerList.get('x-pathname') ?? '/dashboard';

  return (
    <AppShell
      defaultOpen={defaultOpen}
      initialPathname={initialPathname}
      user={{
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
      }}
    >
      {children}
    </AppShell>
  );
}
