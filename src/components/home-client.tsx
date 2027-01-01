'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Flame,
  Layers,
  PauseCircle,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { LearningRingGroup } from '@/components/learning-rings';
import type { LearnerDashboardSummary } from '@/modules/progress/server-summary';

export function HomeClient({ summary }: { summary: LearnerDashboardSummary }) {
  const t = useTranslations('home');
  const tc = useTranslations('common');
  const [isRestDay, setIsRestDay] = useState(summary.streak.isRestDayToday);
  const [restDayError, setRestDayError] = useState<string | null>(null);

  const { rings, streak, dueCount, dailyMinutes, weeklyRhythm } = summary;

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
    <div className="grid gap-6">
      {/* Signature Deep Indigo Hero Card with Concentric Orbital Rings */}
      <section className="hero-indigo animate-rise relative overflow-hidden rounded-[2rem] p-6 text-white sm:p-8">
        {/* Ambient concentric orbital rings */}
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full border border-white/12"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-8 h-48 w-48 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-60 w-60 rounded-full bg-[#6E56F0]/25 blur-3xl"
        />

        <div className="relative z-10 grid gap-6">
          {/* Heading + friendly pill */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="grid gap-1.5">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/14 px-3 py-1 text-xs font-semibold text-white/95 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-[#FFD166]" aria-hidden />
                {dailyMinutes} min · {tc('dueCount', { count: dueCount })}
              </span>
              <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.025em] text-white sm:text-[34px]">
                {t('title')}
              </h1>
            </div>
            <span
              className="hanzi hidden rounded-2xl bg-white/12 px-4 py-2 text-2xl font-bold text-white/90 backdrop-blur-sm sm:inline-flex"
              lang="zh-Hant-TW"
              aria-hidden="true"
            >
              加油！
            </span>
          </div>

          {/* Inner Frosted Glass Due & Streak Card */}
          <div className="glass-dark grid gap-5 rounded-3xl p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/18 text-3xl font-extrabold tabular-nums text-white shadow-inner sm:h-[72px] sm:w-[72px] sm:text-4xl">
                {dueCount}
              </div>
              <div className="grid gap-1">
                <h2 className="text-lg font-bold tracking-[-0.015em] text-white">
                  {t('dueCardTitle')}
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-sm text-white/85">
                  {isRestDay ? (
                    <PauseCircle className="h-4 w-4 text-[#FFD166]" aria-hidden />
                  ) : (
                    <Flame className="h-4 w-4 text-[#FFA94D]" aria-hidden />
                  )}
                  <span className="font-semibold text-white">
                    {t('streakDays', { count: streak.currentStreakDays })}
                  </span>
                  <span className="text-white/60">·</span>
                  <span>
                    {isRestDay
                      ? t('restDayActive')
                      : t('weeklyConsistency', {
                          active: streak.weeklyActiveDays,
                        })}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                size="lg"
                asChild
                className="bg-white bg-none text-[#251965] shadow-[0_8px_24px_rgba(15,10,45,0.22)] hover:bg-white/95 hover:text-[#251965]"
              >
                <Link href="/practice/session">
                  {t('startReview')}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </Button>
              <Button variant="glassDark" size="lg" asChild>
                <Link href="/discover">{t('browseCollections')}</Link>
              </Button>
            </div>
          </div>

          {/* Rest day action row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleToggleRestDay}
              aria-pressed={isRestDay}
              className="press-spring inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/18"
            >
              <PauseCircle className="h-4 w-4 text-[#FFD166]" aria-hidden />
              {t('takeRestDay')}
            </button>
            {restDayError && (
              <p
                role="status"
                aria-live="polite"
                className="rounded-full bg-[#FFD166]/20 px-3 py-1 text-xs font-semibold text-[#FFE6A3]"
              >
                {restDayError}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Pastel 2×2 / 4-col Quick Stats Tiles */}
      <section className="animate-rise-delay-1 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        <div
          className="press-spring grid gap-3 rounded-3xl p-5 shadow-[0_4px_18px_rgba(45,31,122,0.04)]"
          style={{ backgroundColor: 'var(--pastel-lavender)' }}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/75 text-[var(--accent-primary)] shadow-sm dark:bg-white/10">
            <BookOpen className="h-5 w-5" strokeWidth={2} aria-hidden />
          </span>
          <div className="grid gap-0.5">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {t('ringLearn')}
            </span>
            <span className="text-2xl font-extrabold tracking-[-0.03em] tabular-nums text-[var(--text-primary)]">
              {rings.learnCurrent}<span className="text-base font-semibold text-[var(--text-muted)]">/{rings.learnTarget}</span>
            </span>
          </div>
        </div>

        <div
          className="press-spring grid gap-3 rounded-3xl p-5 shadow-[0_4px_18px_rgba(45,31,122,0.04)]"
          style={{ backgroundColor: 'var(--pastel-sky)' }}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/75 text-[var(--status-info)] shadow-sm dark:bg-white/10">
            <Layers className="h-5 w-5" strokeWidth={2} aria-hidden />
          </span>
          <div className="grid gap-0.5">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {t('ringPractice')}
            </span>
            <span className="text-2xl font-extrabold tracking-[-0.03em] tabular-nums text-[var(--text-primary)]">
              {rings.practiceCurrent}<span className="text-base font-semibold text-[var(--text-muted)]">/{rings.practiceTarget}</span>
            </span>
          </div>
        </div>

        <div
          className="press-spring grid gap-3 rounded-3xl p-5 shadow-[0_4px_18px_rgba(45,31,122,0.04)]"
          style={{ backgroundColor: 'var(--pastel-mint)' }}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/75 text-[var(--status-success)] shadow-sm dark:bg-white/10">
            <Sparkles className="h-5 w-5" strokeWidth={2} aria-hidden />
          </span>
          <div className="grid gap-0.5">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {t('ringRemember')}
            </span>
            <span className="text-2xl font-extrabold tracking-[-0.03em] tabular-nums text-[var(--text-primary)]">
              {rings.rememberCurrent}<span className="text-base font-semibold text-[var(--text-muted)]">/{rings.rememberTarget}</span>
            </span>
          </div>
        </div>

        <div
          className="press-spring grid gap-3 rounded-3xl p-5 shadow-[0_4px_18px_rgba(45,31,122,0.04)]"
          style={{ backgroundColor: 'var(--pastel-peach)' }}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/75 text-[var(--status-warning)] shadow-sm dark:bg-white/10">
            <Flame className="h-5 w-5" strokeWidth={2} aria-hidden />
          </span>
          <div className="grid gap-1.5">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {t('streakTitle')}
            </span>
            <span className="text-2xl font-extrabold tracking-[-0.03em] tabular-nums text-[var(--text-primary)]">
              {t('streakDays', { count: streak.currentStreakDays })}
            </span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {weeklyRhythm.map((active, idx) => (
                <span
                  key={idx}
                  className={
                    active
                      ? 'h-2 w-2 rounded-full bg-[var(--ring-practice)]'
                      : 'h-2 w-2 rounded-full bg-black/10 dark:bg-white/20'
                  }
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Learning Rings Frosted Glass Card */}
      <Card className="animate-rise-delay-2 grid gap-6 p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold tracking-[-0.015em] text-[var(--text-primary)]">
            {t('ringsTitle')}
          </h2>
          <Badge variant="accent">{t('ringRememberNote')}</Badge>
        </div>
        <LearningRingGroup
          learn={{
            current: rings.learnCurrent,
            target: rings.learnTarget,
            label: t('ringLearn'),
          }}
          practice={{
            current: rings.practiceCurrent,
            target: rings.practiceTarget,
            label: t('ringPractice'),
          }}
          remember={{
            current: rings.rememberCurrent,
            target: rings.rememberTarget,
            label: t('ringRemember'),
            note: t('ringRememberNote'),
          }}
        />
      </Card>

      {/* Playful Chinese Explorer Teaser Card */}
      <Card className="animate-rise-delay-2 flex flex-col justify-between gap-4 border-dashed border-[var(--accent-primary)]/25 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--pastel-lavender)] text-[var(--accent-primary)]">
            <Compass className="h-5 w-5" strokeWidth={2} aria-hidden />
          </span>
          <div className="grid gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-[var(--text-primary)]">
                {t('explorerTeaserTitle')}
              </span>
              <Badge variant="deferred">{tc('phase3')}</Badge>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {t('explorerTeaserBody')}
            </p>
          </div>
        </div>
        <Button variant="secondary" size="sm" className="w-fit shrink-0" asChild>
          <Link href="/discover#explorer">
            {t('openDiscover')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </Button>
      </Card>
    </div>
  );
}
