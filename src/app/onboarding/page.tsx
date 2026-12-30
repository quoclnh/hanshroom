'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { INITIAL_LEARNING_DEFAULTS } from '@/config/learning-defaults';

export default function OnboardingPage() {
  const t = useTranslations('onboarding');
  const ts = useTranslations('settings');
  const router = useRouter();
  const [dailyMinutes, setDailyMinutes] = useState(15);

  const handleFinish = () => {
    router.push('/');
  };

  return (
    <div className="mx-auto grid max-w-xl gap-8 py-6">
      <header className="grid gap-1.5 border-b border-[var(--border-subtle)] pb-6">
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] text-[var(--text-primary)]">
          {t('title')}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          {t('subtitle')}
        </p>
      </header>

      <Card className="grid gap-5 p-7">
        <div className="grid gap-1">
          <CardTitle>{ts('dailyGoal')}</CardTitle>
          <CardDescription>5 – 60 min / day</CardDescription>
        </div>
        <div className="flex flex-wrap gap-2">
          {INITIAL_LEARNING_DEFAULTS.supportedDailyMinutes.map((mins) => (
            <Button
              key={mins}
              size="sm"
              variant={dailyMinutes === mins ? 'default' : 'outline'}
              onClick={() => setDailyMinutes(mins)}
            >
              {mins} min
            </Button>
          ))}
        </div>
        <Button size="lg" className="mt-2 w-full sm:w-fit" onClick={handleFinish}>
          {t('finish')}
        </Button>
      </Card>
    </div>
  );
}
