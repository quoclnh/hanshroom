'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Compass, Flame, PauseCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LearningRingGroup } from '@/components/learning-rings';
import { getRingTargetsForMinutes } from '@/config/learning-defaults';

const WEEKLY_RHYTHM = [true, true, false, true, true, false, false];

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
    <div className="grid gap-10">
      {/* Primary Daily Focus — starts directly inside Today's task */}
      <section className="flex flex-col justify-between gap-6 border-b border-[var(--border-subtle)] pb-8 sm:flex-row sm:items-end">
        <div className="grid gap-2">
          <div className="flex items-baseline gap-4">
            <span className="text-5xl font-semibold leading-none tracking-[-0.04em] tabular-nums text-[var(--text-primary)] sm:text-6xl">
              4
            </span>
            <div className="grid gap-0.5">
              <h2 className="text-lg font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                {t('dueCardTitle')}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                15 min · {tc('dueCount', { count: 4 })}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button size="lg" asChild>
            <Link href="/practice/session">{t('startReview')}</Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="/discover">{t('browseCollections')}</Link>
          </Button>
        </div>
      </section>

      {/* Daily Learning Rings + Flexible Streak on open editorial split */}
      <section className="grid gap-10 md:grid-cols-12 md:items-start">
        <div className="grid gap-5 md:col-span-7">
          <h2 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
            {t('ringsTitle')}
          </h2>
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
        </div>

        <div className="grid gap-5 border-t border-[var(--border-subtle)] pt-8 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-8">
          <div className="flex items-center gap-2">
            {isRestDay ? (
              <PauseCircle
                className="h-4 w-4 text-[var(--status-warning)]"
                strokeWidth={1.75}
                aria-hidden
              />
            ) : (
              <Flame
                className="h-4 w-4 text-[var(--ring-practice)]"
                strokeWidth={1.75}
                aria-hidden
              />
            )}
            <h2 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
              {t('streakTitle')}
            </h2>
          </div>

          <div className="grid gap-1">
            <p className="text-4xl font-semibold tracking-[-0.03em] tabular-nums text-[var(--text-primary)]">
              {t('streakDays', { count: 3 })}
            </p>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {isRestDay
                ? t('restDayActive')
                : t('weeklyConsistency', { active: 4 })}
            </p>
          </div>

          {/* Minimal 7-dot weekly rhythm bar */}
          <div className="flex items-center gap-2" aria-hidden="true">
            {WEEKLY_RHYTHM.map((active, idx) => (
              <span
                key={idx}
                className={
                  active
                    ? 'h-2.5 w-2.5 rounded-full bg-[var(--accent-primary)]'
                    : 'h-2.5 w-2.5 rounded-full bg-[var(--border-subtle)]'
                }
              />
            ))}
          </div>

          <div className="grid gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              className="w-fit"
              onClick={handleToggleRestDay}
              aria-pressed={isRestDay}
            >
              {t('takeRestDay')}
            </Button>
            {restDayError && (
              <p
                role="status"
                aria-live="polite"
                className="text-xs font-medium text-[var(--status-warning)]"
              >
                {restDayError}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Quiet Chinese Explorer hairline link row (lives inside Discover) */}
      <section className="flex flex-col justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Compass
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-primary)]"
            strokeWidth={1.75}
            aria-hidden
          />
          <div className="grid gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {t('explorerTeaserTitle')}
              </span>
              <Badge variant="deferred">{tc('phase3')}</Badge>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              {t('explorerTeaserBody')}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="sm" className="w-fit shrink-0" asChild>
          <Link href="/discover#explorer">{t('openDiscover')}</Link>
        </Button>
      </section>
    </div>
  );
}
