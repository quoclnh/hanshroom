import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowRight, BookOpen, MessageSquareText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getFilteredSyntheticCatalog } from '@/modules/content/queries';

const PASTEL_ACCENTS = [
  'var(--pastel-lavender)',
  'var(--pastel-sky)',
  'var(--pastel-mint)',
  'var(--pastel-peach)',
];

export default async function MyLearningPage() {
  const t = await getTranslations('learning');
  const tc = await getTranslations('common');
  const locale = await getLocale();
  const catalog = getFilteredSyntheticCatalog();

  return (
    <div className="grid gap-8">
      <header className="animate-rise flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--pastel-mint)] text-[var(--status-success)]">
              <BookOpen className="h-4 w-4" strokeWidth={2.2} aria-hidden />
            </span>
            <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.025em] text-[var(--text-primary)] sm:text-[32px]">
              {t('title')}
            </h1>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
            {t('subtitle')}
          </p>
        </div>
        <Badge variant="deferred">{t('miningDeferred')}</Badge>
      </header>

      <section className="animate-rise-delay-1 grid gap-4">
        <h2 className="flex items-center gap-2 text-base font-bold tracking-[-0.01em] text-[var(--text-primary)]">
          {t('vocabTab')}
          <Badge variant="accent">{catalog.vocabulary.length}</Badge>
        </h2>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {catalog.vocabulary.map((item, idx) => {
            const gloss =
              item.glosses.find((g) => g.locale === locale) ?? item.glosses[0];
            return (
              <div
                key={item.id}
                className="glass-card press-spring flex items-center justify-between gap-4 rounded-3xl p-5"
              >
                <div className="flex items-center gap-4">
                  <span
                    className="hanzi flex h-14 min-w-[3.5rem] items-center justify-center rounded-2xl px-3 text-2xl font-bold text-[var(--text-primary)]"
                    style={{
                      backgroundColor:
                        PASTEL_ACCENTS[idx % PASTEL_ACCENTS.length],
                    }}
                    lang="zh-Hant-TW"
                  >
                    {item.traditional}
                  </span>
                  <div className="grid gap-0.5">
                    <span className="text-base font-bold text-[var(--text-primary)]">
                      {gloss?.meaning}
                    </span>
                    <span className="text-xs font-medium text-[var(--text-muted)]">
                      {item.pinyin}
                    </span>
                  </div>
                </div>
                <Badge variant="sky">{item.tocflLevel ?? 'A1'}</Badge>
              </div>
            );
          })}
        </div>
      </section>

      <section className="animate-rise-delay-2 grid gap-4">
        <h2 className="flex items-center gap-2 text-base font-bold tracking-[-0.01em] text-[var(--text-primary)]">
          <MessageSquareText className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden />
          {t('sentencesTab')}
          <Badge variant="default">{catalog.sentences.length}</Badge>
        </h2>
        <div className="grid gap-3.5">
          {catalog.sentences.map((s) => {
            const tr =
              s.translations.find((x) => x.locale === locale) ??
              s.translations[0];
            return (
              <div
                key={s.id}
                className="glass-card grid gap-2 rounded-3xl p-5 sm:p-6"
              >
                <p
                  className="hanzi text-xl font-semibold leading-relaxed text-[var(--text-primary)] sm:text-2xl"
                  lang="zh-Hant-TW"
                >
                  {s.traditional}
                </p>
                <p className="text-xs font-medium text-[var(--accent-primary)]">
                  {s.pinyin}
                </p>
                <p className="pt-0.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {tr?.translation}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5">
        <p className="text-sm text-[var(--text-secondary)]">{t('emptyDesc')}</p>
        <Button asChild size="sm" variant="secondary">
          <Link href="/discover">
            {tc('continue')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </Button>
      </div>
    </div>
  );
}
