import { getTranslations } from 'next-intl/server';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function SignInPage() {
  const t = await getTranslations('auth');
  return (
    <div className="mx-auto max-w-md py-10">
      <Card className="grid gap-4">
        <CardTitle>{t('signInTitle')}</CardTitle>
        <CardDescription>
          Managed Supabase Auth connects here once NEXT_PUBLIC_SUPABASE_URL and
          NEXT_PUBLIC_SUPABASE_ANON_KEY are configured in .env.local.
        </CardDescription>
        <Badge variant="accent" className="w-fit">
          AuthProvider Adapter (ADR-001)
        </Badge>
      </Card>
    </div>
  );
}
