import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getFilteredSyntheticCatalog } from '@/modules/content/queries';

export default async function MyLearningPage() {
  const t = await getTranslations('learning');
  const tc = await getTranslations('common');
  const locale = await getLocale();
  const catalog = getFilteredSyntheticCatalog();

  return (
    <div className="grid gap-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div className="grid gap-1.5">
          <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
            {t('subtitle')}
          </p>
        </div>
        <Badge variant="deferred">{t('miningDeferred')}</Badge>
      </header>

      <section className="grid gap-4">
        <h2 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
          {t('vocabTab')}
        </h2>
        <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          {catalog.vocabulary.map((item) => {
            const gloss =
              item.glosses.find((g) => g.locale === locale) ?? item.glosses[0];
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center sm:gap-6"
              >
                <div className="flex items-baseline gap-4">
                  <span
                    className="hanzi text-[26px] font-medium leading-none text-[var(--text-primary)]"
                    lang="zh-Hant-TW"
                  >
                    {item.traditional}
                  </span>
                  <span className="text-sm text-[var(--text-muted)]">
                    {item.pinyin}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {gloss?.meaning}
                  </span>
                  <span className="text-xs font-medium tabular-nums text-[var(--text-muted)]">
                    {item.tocflLevel ?? 'A1'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4">
        <h2 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
          {t('sentencesTab')}
        </h2>
        <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          {catalog.sentences.map((s) => {
            const tr =
              s.translations.find((x) => x.locale === locale) ??
              s.translations[0];
            return (
              <div key={s.id} className="grid gap-1.5 py-5">
                <p
                  className="hanzi text-xl leading-relaxed text-[var(--text-primary)]"
                  lang="zh-Hant-TW"
                >
                  {s.traditional}
                </p>
                <p className="text-xs text-[var(--text-muted)]">{s.pinyin}</p>
                <p className="pt-0.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {tr?.translation}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <p className="text-sm text-[var(--text-secondary)]">{t('emptyDesc')}</p>
        <Button asChild size="sm" variant="outline">
          <Link href="/discover">{tc('continue')}</Link>
        </Button>
      </div>
    </div>
  );
}
