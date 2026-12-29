'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Card, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
      <h1 className="text-2xl font-semibold tracking-tight">{t('title')}</h1>

      <Card className="grid gap-3">
        <CardTitle>{t('language')}</CardTitle>
        <div className="flex gap-2">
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
      </Card>

      <Card className="grid gap-3">
        <CardTitle>{t('dailyGoal')}</CardTitle>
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
      </Card>

      <Card className="grid gap-3">
        <CardTitle>{t('learningFocus')}</CardTitle>
        <div className="flex flex-wrap gap-2">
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
      </Card>

      <Card className="grid gap-3">
        <CardTitle>{t('theme')}</CardTitle>
        <div className="flex gap-2">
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
      </Card>

      <Card className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" asChild>
          <a href="/api/v1/me/export">{t('exportData')}</a>
        </Button>
        <div className="flex items-center gap-2">
          <Badge variant="deferred">{t('notificationsDeferred')}</Badge>
          <span className="sr-only">{tc('phase4')}</span>
        </div>
      </Card>
    </div>
  );
}
