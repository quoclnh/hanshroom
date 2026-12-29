import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { Card, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getFilteredSyntheticCatalog } from '@/modules/content/queries';

export default async function MyLearningPage() {
  const t = await getTranslations('learning');
  const tc = await getTranslations('common');
  const locale = await getLocale();
  const catalog = getFilteredSyntheticCatalog();

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">{t('title')}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('subtitle')}</p>
        </div>
        <Badge variant="deferred">{t('miningDeferred')}</Badge>
      </div>

      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">{t('vocabTab')}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {catalog.vocabulary.map((item) => {
            const gloss =
              item.glosses.find((g) => g.locale === locale) ?? item.glosses[0];
            return (
              <Card key={item.id} className="flex items-center justify-between gap-3">
                <div className="grid gap-0.5">
                  <span
                    className="hanzi text-2xl font-medium text-[var(--text-primary)]"
                    lang="zh-Hant-TW"
                  >
                    {item.traditional}
                  </span>
                  <span className="text-xs text-[var(--text-secondary)]">
                    {item.pinyin}
                  </span>
                  <span className="text-sm text-[var(--text-primary)]">
                    {gloss?.meaning}
                  </span>
                </div>
                <Badge variant="default">{item.tocflLevel ?? 'A1'}</Badge>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">{t('sentencesTab')}</h2>
        <div className="grid gap-3">
          {catalog.sentences.map((s) => {
            const tr =
              s.translations.find((x) => x.locale === locale) ??
              s.translations[0];
            return (
              <Card key={s.id} className="grid gap-1">
                <p className="hanzi text-xl leading-relaxed" lang="zh-Hant-TW">
                  {s.traditional}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">{s.pinyin}</p>
                <p className="text-sm text-[var(--text-primary)]">
                  {tr?.translation}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      <Card className="flex items-center justify-between gap-4">
        <CardDescription>{t('emptyDesc')}</CardDescription>
        <Button asChild size="sm" variant="outline">
          <Link href="/discover">{tc('continue')}</Link>
        </Button>
      </Card>
    </div>
  );
}
