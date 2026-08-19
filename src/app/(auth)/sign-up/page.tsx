import { SignUpForm } from '@/modules/auth/components/sign-up/sign-up-form';
import { resolveAuthCallbackUrl } from '@/modules/auth/lib/callback-url/resolve-auth-callback-url';

type SignUpPageProps = {
  searchParams: Promise<{ callbackURL?: string }>;
};

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const params = await searchParams;
  const callbackURL = resolveAuthCallbackUrl(params.callbackURL);

  return <SignUpForm callbackURL={callbackURL} />;
}
