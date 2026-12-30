import { getTranslations } from 'next-intl/server';
import { HomeClient } from '@/components/home-client';

export default async function HomePage() {
  const t = await getTranslations('home');
  return (
    <div className="grid gap-8">
      <header>
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] text-[var(--text-primary)]">
          {t('title')}
        </h1>
      </header>
      <HomeClient />
    </div>
  );
}
