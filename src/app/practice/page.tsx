import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default async function PracticeHubPage() {
  const t = await getTranslations('practice');
  const tc = await getTranslations('common');
  const tp = await getTranslations('progress');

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

      <section className="flex flex-col justify-between gap-6 border-b border-[var(--border-subtle)] pb-8 sm:flex-row sm:items-end">
        <div className="grid gap-1.5">
          <div className="flex items-baseline gap-4">
            <span className="text-5xl font-semibold leading-none tracking-[-0.04em] tabular-nums text-[var(--text-primary)]">
              4
            </span>
            <div className="grid gap-0.5">
              <h2 className="text-lg font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                {tc('dueCount', { count: 4 })}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                {t('controlledCaveat')}
              </p>
            </div>
          </div>
        </div>
        <Button asChild size="lg">
          <Link href="/practice/session">{t('startSession')}</Link>
        </Button>
      </section>

      <section className="grid gap-6 sm:grid-cols-2">
        <ul className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          <li className="py-3.5 text-sm font-medium text-[var(--text-primary)]">
            {t('modeRecognition')}
          </li>
          <li className="py-3.5 text-sm font-medium text-[var(--text-primary)]">
            {t('modeRecall')}
          </li>
          <li className="py-3.5 text-sm font-medium text-[var(--text-primary)]">
            {t('modeContext')}
          </li>
        </ul>
        <ul className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          <li className="flex items-center justify-between gap-2 py-3.5 text-sm font-medium text-[var(--text-primary)]">
            <span>{t('modeControlledCloze')}</span>
            <Badge variant="warning">{tp('controlledBadge')}</Badge>
          </li>
          <li className="flex items-center justify-between gap-2 py-3.5 text-sm font-medium text-[var(--text-primary)]">
            <span>{t('modeControlledReorder')}</span>
            <Badge variant="warning">{tp('controlledBadge')}</Badge>
          </li>
          <li className="py-3.5 text-sm font-medium text-[var(--text-primary)]">
            {t('modeSelfGraded')}
          </li>
        </ul>
      </section>

      <p className="border-t border-dashed border-[var(--border-subtle)] pt-5 text-sm text-[var(--text-muted)]">
        {t('challengesDeferred')}
      </p>
    </div>
  );
}
