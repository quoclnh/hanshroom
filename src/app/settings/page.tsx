'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { INITIAL_LEARNING_DEFAULTS } from '@/config/learning-defaults';

export default function SettingsPage() {
  const t = useTranslations('settings');
  const tc = useTranslations('common');
  const currentLocale = useLocale();
  const router = useRouter();

  const [dailyMinutes, setDailyMinutes] = useState(15);
  const [focus, setFocus] = useState<'balanced' | 'vocabulary' | 'reading_sentence' | 'listening'>('balanced');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const switchLocale = async (locale: 'en' | 'vi') => {
    await fetch('/api/v1/locale', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale }),
    });
    router.refresh();
  };

  const toggleTheme = (next: 'light' | 'dark') => {
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  };

  return (
    <div className="grid gap-6">
      <header className="animate-rise flex items-center gap-2.5">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--pastel-lavender)] text-[var(--accent-primary)]">
          <Settings className="h-4 w-4" strokeWidth={2.2} aria-hidden />
        </span>
        <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.025em] text-[var(--text-primary)] sm:text-[32px]">
          {t('title')}
        </h1>
      </header>

      <Card className="animate-rise-delay-1 divide-y divide-[var(--border-subtle)] p-6 sm:p-7">
        <section className="grid gap-3 pb-6 sm:grid-cols-3 sm:items-center sm:gap-6">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            {t('language')}
          </h2>
          <div className="flex flex-wrap gap-2.5 sm:col-span-2">
            <Button
              variant={currentLocale === 'en' ? 'default' : 'outline'}
              onClick={() => void switchLocale('en')}
            >
              English
            </Button>
            <Button
              variant={currentLocale === 'vi' ? 'default' : 'outline'}
              onClick={() => void switchLocale('vi')}
            >
              Tiếng Việt
            </Button>
          </div>
        </section>

        <section className="grid gap-3 py-6 sm:grid-cols-3 sm:items-center sm:gap-6">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            {t('dailyGoal')}
          </h2>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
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
        </section>

        <section className="grid gap-3 py-6 sm:grid-cols-3 sm:items-center sm:gap-6">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            {t('learningFocus')}
          </h2>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            {(
              [
                ['balanced', t('focusBalanced')],
                ['vocabulary', t('focusVocabulary')],
                ['reading_sentence', t('focusReading')],
                ['listening', t('focusListening')],
              ] as const
            ).map(([key, label]) => (
              <Button
                key={key}
                size="sm"
                variant={focus === key ? 'default' : 'outline'}
                onClick={() => setFocus(key)}
              >
                {label}
              </Button>
            ))}
          </div>
        </section>

        <section className="grid gap-3 py-6 sm:grid-cols-3 sm:items-center sm:gap-6">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            {t('theme')}
          </h2>
          <div className="flex flex-wrap gap-2.5 sm:col-span-2">
            <Button
              size="sm"
              variant={theme === 'light' ? 'default' : 'outline'}
              onClick={() => toggleTheme('light')}
            >
              {t('themeLight')}
            </Button>
            <Button
              size="sm"
              variant={theme === 'dark' ? 'default' : 'outline'}
              onClick={() => toggleTheme('dark')}
            >
              {t('themeDark')}
            </Button>
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-4 pt-6">
          <Button variant="secondary" asChild>
            <a href="/api/v1/me/export">{t('exportData')}</a>
          </Button>
          <div className="flex items-center gap-2">
            <Badge variant="deferred">{t('notificationsDeferred')}</Badge>
            <span className="sr-only">{tc('phase4')}</span>
          </div>
        </section>
      </Card>
    </div>
  );
}
