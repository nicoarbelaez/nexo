import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';

import { AUTH_SIGN_IN_PATH } from '@/modules/auth/constants/auth';
import { auth } from '@/modules/auth/services/auth';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { PageContent } from '@/shared/page/page-content/page-content';

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect(AUTH_SIGN_IN_PATH);
  }

  return (
    <PageContent variant="centered" padded={false} className="gap-6">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Sesión activa</p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Hola, {session.user.name}
        </h1>
        <p className="text-sm text-muted-foreground">{session.user.email}</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/preview"
          className={cn(buttonVariants(), 'h-11 w-full sm:w-auto')}
        >
          Ver preview PDF
        </Link>
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: 'outline' }),
            'h-11 w-full sm:w-auto',
          )}
        >
          Inicio
        </Link>
      </div>
    </PageContent>
  );
}
