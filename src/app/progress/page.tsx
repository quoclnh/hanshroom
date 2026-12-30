import { getTranslations } from 'next-intl/server';
import { Badge } from '@/components/ui/badge';
import { MasteryDimensionBar } from '@/components/mastery-dimension-bar';

export default async function ProgressPage() {
  const t = await getTranslations('progress');
  const tc = await getTranslations('common');

  return (
    <div className="grid gap-10">
      <header className="grid gap-1.5 border-b border-[var(--border-subtle)] pb-6">
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] text-[var(--text-primary)]">
          {t('title')}
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
          {t('subtitle')}
        </p>
      </header>

      {/* Stage counts in a clean horizontal hairline ledger row */}
      <section className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] border-b border-[var(--border-subtle)] pb-8">
        <div className="pr-4 sm:pr-6">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {t('stageEncountered')}
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] tabular-nums text-[var(--text-primary)] sm:text-4xl">
            4
          </p>
        </div>
        <div className="px-4 sm:px-6">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {t('stageReliable')}
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] tabular-nums text-[var(--text-primary)] sm:text-4xl">
            1
          </p>
        </div>
        <div className="pl-4 sm:pl-6">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {t('stageMastered')}
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] tabular-nums text-[var(--text-primary)] sm:text-4xl">
            0
          </p>
        </div>
      </section>

      {/* 4 Independent Mastery Dimensions (INV-6, INV-7) */}
      <section className="grid gap-5">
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
        <p className="text-xs text-[var(--text-muted)]">
          {t('selfGradedLabel')}: 0 / 0
        </p>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[var(--border-subtle)] pt-6">
        <p className="text-sm text-[var(--text-secondary)]">
          {t('beforeAfterDeferred')}
        </p>
        <Badge variant="deferred">{tc('phase3')}</Badge>
      </section>
    </div>
  );
}
