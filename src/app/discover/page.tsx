import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { Compass } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getFilteredSyntheticCatalog } from '@/modules/content/queries';

export default async function DiscoverPage() {
  const t = await getTranslations('discover');
  const tc = await getTranslations('common');
  const locale = await getLocale();
  const catalog = getFilteredSyntheticCatalog();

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

      {/* Published predefined collections only (INV-1, INV-4) */}
      <section className="grid gap-6 sm:grid-cols-2">
        {catalog.collections.map((col) => (
          <article
            key={col.slug}
            className="flex flex-col justify-between gap-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 transition-colors hover:border-[var(--text-muted)]/40"
          >
            <div className="grid gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  {col.category}
                </span>
                <Badge variant="success">{col.licenseStatus}</Badge>
              </div>
              <h2 className="text-lg font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)]">
                {locale === 'vi' ? col.titleVi : col.titleEn}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {locale === 'vi' ? col.descriptionVi : col.descriptionEn}
              </p>
            </div>
            <div>
              <Button asChild size="sm">
                <Link href={`/study/${col.slug}`}>{t('startStudying')}</Link>
              </Button>
            </div>
          </article>
        ))}
      </section>

      {/* Chinese Explorer integrated inside Discover (per UX & PRD decision) */}
      <section
        id="explorer"
        className="flex flex-col gap-2 border-t border-dashed border-[var(--border-subtle)] pt-7 sm:flex-row sm:items-start sm:gap-4"
      >
        <Compass
          className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-primary)]"
          strokeWidth={1.75}
          aria-hidden
        />
        <div className="grid gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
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
