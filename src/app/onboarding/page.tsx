'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ArrowRight, Sparkles } from 'lucide-react';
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
    <div className="mx-auto grid max-w-xl gap-7 py-6">
      <header className="animate-rise grid gap-2">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--pastel-lavender)] text-[var(--accent-primary)]">
          <Sparkles className="h-5 w-5" aria-hidden />
        </span>
        <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.025em] text-[var(--text-primary)] sm:text-[32px]">
          {t('title')}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          {t('subtitle')}
        </p>
      </header>

      <Card className="animate-rise-delay-1 grid gap-6 p-7">
        <div className="grid gap-1">
          <CardTitle>{ts('dailyGoal')}</CardTitle>
          <CardDescription>5 – 60 min / day</CardDescription>
        </div>
        <div className="flex flex-wrap gap-2.5">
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
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Button>
      </Card>
    </div>
  );
}
