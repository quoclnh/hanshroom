import { getTranslations } from 'next-intl/server';
import { Award, BarChart3, Sparkles, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { MasteryDimensionBar } from '@/components/mastery-dimension-bar';

export default async function ProgressPage() {
  const t = await getTranslations('progress');
  const tc = await getTranslations('common');

  return (
    <div className="grid gap-8">
      <header className="animate-rise grid gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--pastel-lavender)] text-[var(--accent-primary)]">
            <BarChart3 className="h-4 w-4" strokeWidth={2.2} aria-hidden />
          </span>
          <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.025em] text-[var(--text-primary)] sm:text-[32px]">
            {t('title')}
          </h1>
        </div>
        <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
          {t('subtitle')}
        </p>
      </header>

      {/* 3 Pastel Stage Tiles */}
      <section className="animate-rise-delay-1 grid grid-cols-3 gap-3.5 sm:gap-5">
        <div
          className="press-spring grid gap-2 rounded-3xl p-4 sm:p-6"
          style={{ backgroundColor: 'var(--pastel-sky)' }}
        >
          <span className="hidden h-9 w-9 items-center justify-center rounded-2xl bg-white/75 text-[var(--status-info)] sm:flex dark:bg-white/10">
            <Sparkles className="h-4 w-4" aria-hidden />
          </span>
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            {t('stageEncountered')}
          </p>
          <p className="text-3xl font-extrabold tracking-[-0.03em] tabular-nums text-[var(--text-primary)] sm:text-4xl">
            4
          </p>
        </div>

        <div
          className="press-spring grid gap-2 rounded-3xl p-4 sm:p-6"
          style={{ backgroundColor: 'var(--pastel-lavender)' }}
        >
          <span className="hidden h-9 w-9 items-center justify-center rounded-2xl bg-white/75 text-[var(--accent-primary)] sm:flex dark:bg-white/10">
            <TrendingUp className="h-4 w-4" aria-hidden />
          </span>
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            {t('stageReliable')}
          </p>
          <p className="text-3xl font-extrabold tracking-[-0.03em] tabular-nums text-[var(--text-primary)] sm:text-4xl">
            1
          </p>
        </div>

        <div
          className="press-spring grid gap-2 rounded-3xl p-4 sm:p-6"
          style={{ backgroundColor: 'var(--pastel-mint)' }}
        >
          <span className="hidden h-9 w-9 items-center justify-center rounded-2xl bg-white/75 text-[var(--status-success)] sm:flex dark:bg-white/10">
            <Award className="h-4 w-4" aria-hidden />
          </span>
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            {t('stageMastered')}
          </p>
          <p className="text-3xl font-extrabold tracking-[-0.03em] tabular-nums text-[var(--text-primary)] sm:text-4xl">
            0
          </p>
        </div>
      </section>

      {/* 4 Independent Mastery Dimensions inside frosted glass card (INV-6, INV-7) */}
      <Card className="animate-rise-delay-2 grid gap-6 p-6 sm:p-7">
        <MasteryDimensionBar
          controlledLabel={t('controlledBadge')}
          dimensions={[
            { label: t('dimRecognition'), score: 62 },
            { label: t('dimRecall'), score: 44 },
            { label: t('dimContext'), score: 38 },
            {
              label: t('dimControlledProd'),
              score: 30,
              isControlled: true,
              helperText: t('controlledHelper'),
            },
          ]}
        />
        <div className="border-t border-[var(--border-subtle)] pt-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {t('selfGradedLabel')}: 0 / 0
          </p>
        </div>
      </Card>

      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-3xl border-dashed border-[var(--accent-primary)]/25 p-5">
        <p className="text-sm text-[var(--text-secondary)]">
          {t('beforeAfterDeferred')}
        </p>
        <Badge variant="deferred">{tc('phase3')}</Badge>
      </div>
    </div>
  );
}
