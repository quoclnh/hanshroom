import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default async function PracticeHubPage() {
  const t = await getTranslations('practice');
  const tc = await getTranslations('common');

  return (
    <div className="grid gap-6">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="text-sm text-[var(--text-secondary)]">{t('subtitle')}</p>
      </div>

      <Card className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="grid gap-1">
          <div className="flex items-center gap-2">
            <CardTitle>{tc('dueCount', { count: 4 })}</CardTitle>
            <Badge variant="accent">FSRS</Badge>
          </div>
          <CardDescription>{t('controlledCaveat')}</CardDescription>
        </div>
        <Button asChild size="lg">
          <Link href="/practice/session">
            {t('startSession')}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </Button>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <Card className="grid gap-1">
          <Badge variant="default" className="w-fit">{t('modeRecognition')}</Badge>
          <Badge variant="default" className="w-fit">{t('modeRecall')}</Badge>
          <Badge variant="default" className="w-fit">{t('modeContext')}</Badge>
        </Card>
        <Card className="grid gap-1">
          <Badge variant="warning" className="w-fit">{t('modeControlledCloze')}</Badge>
          <Badge variant="warning" className="w-fit">{t('modeControlledReorder')}</Badge>
          <Badge variant="default" className="w-fit">{t('modeSelfGraded')}</Badge>
        </Card>
      </div>

      <Card className="border-dashed">
        <CardDescription>{t('challengesDeferred')}</CardDescription>
      </Card>
    </div>
  );
}
