import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getFilteredSyntheticCatalog } from '@/modules/content/queries';

const CARD_BANDS = [
  'linear-gradient(135deg, #312182 0%, #5B48E2 60%, #836FF8 100%)',
  'linear-gradient(135deg, #E86F38 0%, #F29452 55%, #EC6A8C 100%)',
  'linear-gradient(135deg, #107C60 0%, #24A983 60%, #56CFA8 100%)',
  'linear-gradient(135deg, #2758B8 0%, #4E86EB 60%, #7BA9F7 100%)',
];

const CARD_GLYPHS = ['你', '茶', '學', '走'];

export default async function DiscoverPage() {
  const t = await getTranslations('discover');
  const tc = await getTranslations('common');
  const locale = await getLocale();
  const catalog = getFilteredSyntheticCatalog();

  return (
    <div className="grid gap-8">
      <header className="animate-rise grid gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--pastel-lavender)] text-[var(--accent-primary)]">
            <Compass className="h-4 w-4" strokeWidth={2.2} aria-hidden />
          </span>
          <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.025em] text-[var(--text-primary)] sm:text-[32px]">
            {t('title')}
          </h1>
        </div>
        <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
          {t('subtitle')}
        </p>
      </header>

      {/* Published predefined collections only (INV-1, INV-4) */}
      <section className="animate-rise-delay-1 grid gap-5 sm:grid-cols-2">
        {catalog.collections.map((col, idx) => (
          <article
            key={col.slug}
            className="glass-card press-spring flex flex-col overflow-hidden rounded-3xl"
          >
            {/* Vibrant gradient top band */}
            <div
              className="relative flex h-28 items-end justify-between overflow-hidden p-5 text-white"
              style={{ background: CARD_BANDS[idx % CARD_BANDS.length] }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-8 h-32 w-32 rounded-full border border-white/20"
              />
              <span className="relative z-10 rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-sm">
                {col.category}
              </span>
              <span
                className="hanzi pointer-events-none relative z-10 text-5xl font-bold leading-none text-white/30"
                lang="zh-Hant-TW"
                aria-hidden="true"
              >
                {CARD_GLYPHS[idx % CARD_GLYPHS.length]}
              </span>
            </div>

            {/* Crisp glass body */}
            <div className="flex flex-1 flex-col justify-between gap-5 p-6">
              <div className="grid gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="success">{col.licenseStatus}</Badge>
                </div>
                <h2 className="text-xl font-bold leading-snug tracking-[-0.015em] text-[var(--text-primary)]">
                  {locale === 'vi' ? col.titleVi : col.titleEn}
                </h2>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {locale === 'vi' ? col.descriptionVi : col.descriptionEn}
                </p>
              </div>
              <div>
                <Button asChild size="default" className="w-full sm:w-fit">
                  <Link href={`/study/${col.slug}`}>
                    {t('startStudying')}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </Button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Chinese Explorer integrated inside Discover (per UX & PRD decision) */}
      <section
        id="explorer"
        className="glass-card animate-rise-delay-2 flex flex-col gap-4 rounded-3xl border-dashed border-[var(--accent-primary)]/30 p-6 sm:flex-row sm:items-start"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--pastel-lavender)] text-[var(--accent-primary)]">
          <Sparkles className="h-6 w-6" strokeWidth={2} aria-hidden />
        </span>
        <div className="grid gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold tracking-[-0.01em] text-[var(--text-primary)]">
              {t('explorerSectionTitle')}
            </h2>
            <Badge variant="deferred">{tc('phase3')}</Badge>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
            {t('explorerSectionDesc')}
          </p>
        </div>
      </section>
    </div>
  );
}
