import { headers } from 'next/headers';

import { auth } from '@/modules/auth/services/auth';

export async function requireApiSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return null;
  }

  return session;
}
