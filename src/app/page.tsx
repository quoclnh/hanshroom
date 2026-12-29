import { getTranslations } from 'next-intl/server';
import { HomeClient } from '@/components/home-client';

export default async function HomePage() {
  const t = await getTranslations('home');
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          {t('title')}
        </h1>
      </div>
      <HomeClient />
    </div>
  );
}
