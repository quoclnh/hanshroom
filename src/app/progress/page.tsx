import { getTranslations } from 'next-intl/server';
import { Card, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MasteryDimensionBar } from '@/components/mastery-dimension-bar';

export default async function ProgressPage() {
  const t = await getTranslations('progress');
  const tc = await getTranslations('common');

  return (
    <div className="grid gap-6">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="text-sm text-[var(--text-secondary)]">{t('subtitle')}</p>
      </div>

      {/* 4 Independent Mastery Dimensions (INV-6, INV-7) */}
      <Card className="grid gap-4">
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
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardDescription>{t('stageEncountered')}</CardDescription>
          <p className="mt-1 text-2xl font-semibold tabular-nums">4</p>
        </Card>
        <Card>
          <CardDescription>{t('stageReliable')}</CardDescription>
          <p className="mt-1 text-2xl font-semibold tabular-nums">1</p>
        </Card>
        <Card>
          <CardDescription>{t('stageMastered')}</CardDescription>
          <p className="mt-1 text-2xl font-semibold tabular-nums">0</p>
        </Card>
      </div>

      <Card className="flex items-center justify-between gap-3 border-dashed">
        <CardDescription>{t('beforeAfterDeferred')}</CardDescription>
        <Badge variant="deferred">{tc('phase3')}</Badge>
      </Card>
    </div>
  );
}
