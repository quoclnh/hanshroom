import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ArrowRight, Brain, CheckCircle2, Layers, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { loadLearnerDashboardSummary } from '@/modules/progress/server-summary';

export default async function PracticeHubPage() {
  const t = await getTranslations('practice');
  const tc = await getTranslations('common');
  const tp = await getTranslations('progress');
  const { dueCount } = await loadLearnerDashboardSummary();

  return (
    <div className="grid gap-8">
      <header className="animate-rise grid gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--pastel-sky)] text-[var(--status-info)]">
            <Layers className="h-4 w-4" strokeWidth={2.2} aria-hidden />
          </span>
          <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.025em] text-[var(--text-primary)] sm:text-[32px]">
            {t('title')}
          </h1>
        </div>
        <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
          {t('subtitle')}
        </p>
      </header>

      {/* Deep Indigo Ready-to-Review Hero Card */}
      <section className="hero-indigo animate-rise-delay-1 relative overflow-hidden rounded-[2rem] p-6 text-white sm:p-8">
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute -top-20 -right-16 h-60 w-60 rounded-full border border-white/15"
        />
        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/18 text-3xl font-extrabold tabular-nums text-white sm:h-[72px] sm:w-[72px] sm:text-4xl">
              {dueCount}
            </div>
            <div className="grid gap-1">
              <h2 className="text-xl font-bold tracking-[-0.015em] text-white">
                {tc('dueCount', { count: dueCount })}
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-white/80">
                {t('controlledCaveat')}
              </p>
            </div>
          </div>
          <Button
            asChild
            size="lg"
            className="shrink-0 bg-white bg-none text-[#251965] shadow-[0_8px_24px_rgba(15,10,45,0.22)] hover:bg-white/95 hover:text-[#251965]"
          >
            <Link href="/practice/session">
              {t('startSession')}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
        </div>
      </section>

      {/* Rounded-3xl Glass Exercise Mode Cards */}
      <section className="animate-rise-delay-2 grid gap-4 sm:grid-cols-2">
        <div className="glass-card grid gap-3 rounded-3xl p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--pastel-mint)] text-[var(--status-success)]">
              <Brain className="h-4 w-4" aria-hidden />
            </span>
            {t('modeRecognition')}
          </div>
          <ul className="grid gap-2.5 pt-1">
            <li className="flex items-center justify-between rounded-2xl bg-[var(--pastel-mint)]/55 px-4 py-3 text-sm font-semibold text-[var(--text-primary)]">
              {t('modeRecognition')}
              <CheckCircle2 className="h-4 w-4 text-[var(--status-success)]" aria-hidden />
            </li>
            <li className="flex items-center justify-between rounded-2xl bg-[var(--pastel-sky)]/60 px-4 py-3 text-sm font-semibold text-[var(--text-primary)]">
              {t('modeRecall')}
              <CheckCircle2 className="h-4 w-4 text-[var(--status-info)]" aria-hidden />
            </li>
            <li className="flex items-center justify-between rounded-2xl bg-[var(--pastel-lavender)]/70 px-4 py-3 text-sm font-semibold text-[var(--text-primary)]">
              {t('modeContext')}
              <CheckCircle2 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden />
            </li>
          </ul>
        </div>

        <div className="glass-card grid gap-3 rounded-3xl p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--pastel-peach)] text-[var(--status-warning)]">
              <Sparkles className="h-4 w-4" aria-hidden />
            </span>
            {tp('dimControlledProd')}
          </div>
          <ul className="grid gap-2.5 pt-1">
            <li className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--pastel-peach)]/55 px-4 py-3 text-sm font-semibold text-[var(--text-primary)]">
              <span>{t('modeControlledCloze')}</span>
              <Badge variant="warning">{tp('controlledBadge')}</Badge>
            </li>
            <li className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--pastel-peach)]/55 px-4 py-3 text-sm font-semibold text-[var(--text-primary)]">
              <span>{t('modeControlledReorder')}</span>
              <Badge variant="warning">{tp('controlledBadge')}</Badge>
            </li>
            <li className="flex items-center justify-between rounded-2xl bg-[var(--surface-subtle)]/75 px-4 py-3 text-sm font-semibold text-[var(--text-primary)]">
              {t('modeSelfGraded')}
            </li>
          </ul>
        </div>
      </section>

      <div className="glass-card rounded-3xl border-dashed border-[var(--accent-primary)]/25 px-5 py-4 text-sm text-[var(--text-muted)]">
        {t('challengesDeferred')}
      </div>
    </div>
  );
}
