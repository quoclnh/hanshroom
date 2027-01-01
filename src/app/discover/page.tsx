import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { loadPublishedCollections } from '@/modules/content/server-catalog';

const BANNER_STYLES = [
  {
    gradient: 'linear-gradient(135deg, #2E2075 0%, #5240D4 60%, #7C66F5 100%)',
    glyph: '你',
  },
  {
    gradient: 'linear-gradient(135deg, #E86A2E 0%, #F28C28 55%, #F26A8D 100%)',
    glyph: '說',
  },
  {
    gradient: 'linear-gradient(135deg, #0E7490 0%, #16A37A 100%)',
    glyph: '讀',
  },
  {
    gradient: 'linear-gradient(135deg, #1E3A8A 0%, #4F46E5 100%)',
    glyph: '寫',
  },
  {
    gradient: 'linear-gradient(135deg, #9D174D 0%, #E11D48 55%, #F59E0B 100%)',
    glyph: '文',
  },
];

export default async function DiscoverPage() {
  const t = await getTranslations('discover');
  const tc = await getTranslations('common');
  const locale = await getLocale();
  const { collections } = await loadPublishedCollections();

  return (
    <div className="grid gap-6">
      <div className="animate-rise grid gap-1.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--pastel-lavender)] text-[var(--accent-primary)]">
            <Compass className="h-5 w-5" aria-hidden />
          </span>
          <h1 className="text-[28px] font-extrabold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[32px]">
            {t('title')}
          </h1>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">{t('subtitle')}</p>
      </div>

      {/* Published collections from live DB (INV-1, INV-4) */}
      <div className="grid gap-5 sm:grid-cols-2">
        {collections.map((col, idx) => {
          const style = BANNER_STYLES[idx % BANNER_STYLES.length]!;
          return (
            <article
              key={col.slug}
              className="glass-card press-spring animate-rise flex flex-col overflow-hidden rounded-3xl"
            >
              <div
                className="relative flex h-28 items-end justify-between overflow-hidden px-6 pb-4 text-white"
                style={{ background: style.gradient }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-8 h-32 w-32 rounded-full border border-white/20"
                />
                <div className="relative z-10 flex items-center gap-2">
                  <span className="inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                    {col.category}
                  </span>
                  <span className="inline-flex rounded-full bg-black/15 px-3 py-1 text-xs font-semibold tabular-nums backdrop-blur-sm">
                    {col.itemCount}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="hanzi relative z-10 text-4xl font-bold text-white/30"
                  lang="zh-Hant-TW"
                >
                  {style.glyph}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                <div className="grid gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="success">{col.licenseStatus}</Badge>
                  </div>
                  <h2 className="text-lg font-bold tracking-[-0.015em] text-[var(--text-primary)]">
                    {locale === 'vi' ? col.titleVi : col.titleEn}
                  </h2>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {locale === 'vi' ? col.descriptionVi : col.descriptionEn}
                  </p>
                </div>

                <Button asChild size="sm" className="w-fit">
                  <Link href={`/study/${col.slug}`}>
                    {t('startStudying')}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Chinese Explorer integrated inside Discover */}
      <div
        id="explorer"
        className="glass-card flex items-start gap-4 rounded-3xl border-dashed p-6"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--pastel-lavender)] text-[var(--accent-primary)]">
          <Sparkles className="h-6 w-6" aria-hidden />
        </span>
        <div className="grid gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              {t('explorerSectionTitle')}
            </h2>
            <Badge variant="deferred">{tc('phase3')}</Badge>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {t('explorerSectionDesc')}
          </p>
        </div>
      </div>
    </div>
  );
}
