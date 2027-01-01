import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowRight, BookOpen } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription } from '@/components/ui/card';
import { loadStudyVocabForCollection } from '@/modules/content/server-catalog';

const HANZI_CHIP_COLORS = [
  'bg-[var(--pastel-lavender)] text-[var(--accent-primary)]',
  'bg-[var(--pastel-sky)] text-[var(--status-info)]',
  'bg-[var(--pastel-mint)] text-[var(--ring-learn)]',
  'bg-[var(--pastel-peach)] text-[var(--status-warning)]',
];

export default async function MyLearningPage() {
  const t = await getTranslations('learning');
  const tc = await getTranslations('common');
  const locale = await getLocale();
  const catalog = await loadStudyVocabForCollection(undefined, 24);

  return (
    <div className="grid gap-6">
      <div className="animate-rise flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--pastel-mint)] text-[var(--ring-learn)]">
              <BookOpen className="h-5 w-5" aria-hidden />
            </span>
            <h1 className="text-[28px] font-extrabold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[32px]">
              {t('title')}
            </h1>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">{t('subtitle')}</p>
        </div>
        <Badge variant="deferred">{t('miningDeferred')}</Badge>
      </div>

      <section className="grid gap-3">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          {t('vocabTab')}
        </h2>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {catalog.items.map((item, idx) => {
            const meaning = locale === 'vi' ? item.meaningVi : item.meaningEn;
            const chipClass = HANZI_CHIP_COLORS[idx % HANZI_CHIP_COLORS.length]!;
            return (
              <div
                key={item.id}
                className="glass-card press-spring flex items-center justify-between gap-4 rounded-3xl p-4"
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`hanzi flex h-14 min-w-[56px] items-center justify-center rounded-2xl px-2 text-2xl font-bold ${chipClass}`}
                    lang="zh-Hant-TW"
                  >
                    {item.traditional}
                  </span>
                  <div className="grid gap-0.5">
                    <span className="pinyin text-xs font-medium text-[var(--text-secondary)]">
                      {item.pinyin}
                    </span>
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      {meaning}
                    </span>
                    {locale === 'vi' && item.sinoVietnamese && (
                      <span className="text-xs text-[var(--text-muted)]">
                        {item.sinoVietnamese}
                      </span>
                    )}
                  </div>
                </div>
                <Badge variant="default">{item.level ?? 'L1'}</Badge>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          {t('sentencesTab')}
        </h2>
        <div className="grid gap-3.5">
          {catalog.sentences.map((s) => {
            const tr = locale === 'vi' ? s.translationVi : s.translationEn;
            return (
              <Card key={s.id} className="grid gap-1.5 rounded-3xl p-5">
                <p
                  className="hanzi text-xl font-medium leading-relaxed text-[var(--text-primary)]"
                  lang="zh-Hant-TW"
                >
                  {s.traditional}
                </p>
                {s.pinyin && (
                  <p className="pinyin text-xs font-medium text-[var(--text-secondary)]">
                    {s.pinyin}
                  </p>
                )}
                <p className="text-sm text-[var(--text-primary)]">{tr}</p>
              </Card>
            );
          })}
        </div>
      </section>

      <Card className="flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5">
        <CardDescription>{t('emptyDesc')}</CardDescription>
        <Button asChild size="sm" variant="outline">
          <Link href="/discover">
            {tc('continue')}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </Button>
      </Card>
    </div>
  );
}
