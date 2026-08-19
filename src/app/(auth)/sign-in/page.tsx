import { SignInForm } from '@/modules/auth/components/sign-in-form';
import { resolveAuthCallbackUrl } from '@/modules/auth/lib/callback-url/resolve-auth-callback-url';

type SignInPageProps = {
  searchParams: Promise<{ callbackURL?: string }>;
};

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const params = await searchParams;
  const callbackURL = resolveAuthCallbackUrl(params.callbackURL);

  return <SignInForm callbackURL={callbackURL} />;
}
