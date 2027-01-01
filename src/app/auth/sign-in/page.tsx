import { getTranslations } from 'next-intl/server';
import { AuthForm } from '@/components/auth-form';

export default async function SignInPage() {
  const t = await getTranslations('auth');

  return (
    <div className="mx-auto max-w-md py-12 sm:py-16">
      <h1 className="sr-only">{t('signInTitle')}</h1>
      <AuthForm />
    </div>
  );
}
