'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ArrowRight, Compass, Flame, PauseCircle } from 'lucide-react';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LearningRingGroup } from '@/components/learning-rings';
import { getRingTargetsForMinutes } from '@/config/learning-defaults';

export function HomeClient() {
  const t = useTranslations('home');
  const tc = useTranslations('common');
  const [isRestDay, setIsRestDay] = useState(false);
  const [restDayError, setRestDayError] = useState<string | null>(null);

  const targets = getRingTargetsForMinutes(15);

  function handleToggleRestDay() {
    const next = !isRestDay;
    setRestDayError(null);
    setIsRestDay(next);

    // Best-effort persistence; ignore 401 in unauthenticated preview mode
    fetch('/api/v1/progress/rest-day', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isRestDay: next }),
    })
      .then((res) => {
        if (res.status === 401 || res.ok) return;
        setIsRestDay(!next);
        setRestDayError(t('restDayError'));
      })
      .catch(() => {
        setIsRestDay(!next);
        setRestDayError(t('restDayError'));
      });
  }

  return (
    <div className="grid gap-5">
      {/* Minimal Phase 1 Review-Due Banner (no E16 push notifications yet) */}
      <Card className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="grid gap-1">
          <div className="flex items-center gap-2">
            <CardTitle>{t('dueCardTitle')}</CardTitle>
            <Badge variant="accent">{tc('dueCount', { count: 4 })}</Badge>
          </div>
          <CardDescription>
            15 min · {tc('dueCount', { count: 4 })}
          </CardDescription>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/practice/session">
              {t('startReview')}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/discover">{t('browseCollections')}</Link>
          </Button>
        </div>
      </Card>

      {/* Daily Learning Rings + Flexible Streak */}
      <div className="grid gap-5 md:grid-cols-5">
        <Card className="md:col-span-3">
          <CardTitle className="mb-4">{t('ringsTitle')}</CardTitle>
          <LearningRingGroup
            learn={{ current: 2, target: targets.learn, label: t('ringLearn') }}
            practice={{
              current: 5,
              target: targets.practice,
              label: t('ringPractice'),
            }}
            remember={{
              current: 4,
              target: targets.remember,
              label: t('ringRemember'),
              note: t('ringRememberNote'),
            }}
          />
        </Card>

        <Card className="flex flex-col justify-between gap-4 md:col-span-2">
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                {isRestDay ? (
                  <PauseCircle
                    className="h-5 w-5 text-[var(--status-warning)]"
                    aria-hidden
                  />
                ) : (
                  <Flame
                    className="h-5 w-5 text-[var(--ring-practice)]"
                    aria-hidden
                  />
                )}
                {t('streakTitle')}
              </CardTitle>
            </div>
            <p className="text-3xl font-semibold tabular-nums text-[var(--text-primary)]">
              {t('streakDays', { count: 3 })}
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              {isRestDay
                ? t('restDayActive')
                : t('weeklyConsistency', { active: 4 })}
            </p>
          </div>
          <div className="grid gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={handleToggleRestDay}
              aria-pressed={isRestDay}
            >
              {t('takeRestDay')}
            </Button>
            {restDayError && (
              <p
                role="status"
                aria-live="polite"
                className="text-xs text-[var(--status-warning)]"
              >
                {restDayError}
              </p>
            )}
          </div>
        </Card>
      </div>

      {/* Compact Chinese Explorer teaser link (lives inside Discover) */}
      <Card className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Compass
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-primary)]"
            aria-hidden
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[var(--text-primary)]">
                {t('explorerTeaserTitle')}
              </span>
              <Badge variant="deferred">{tc('phase3')}</Badge>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              {t('explorerTeaserBody')}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/discover#explorer">
            {t('openDiscover')}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </Button>
      </Card>
    </div>
  );
}
