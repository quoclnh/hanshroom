import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { Compass } from 'lucide-react';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getFilteredSyntheticCatalog } from '@/modules/content/queries';

export default async function DiscoverPage() {
  const t = await getTranslations('discover');
  const tc = await getTranslations('common');
  const locale = await getLocale();
  const catalog = getFilteredSyntheticCatalog();

  return (
    <div className="grid gap-6">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="text-sm text-[var(--text-secondary)]">{t('subtitle')}</p>
      </div>

      {/* Published predefined collections only (INV-1, INV-4) */}
      <div className="grid gap-4 sm:grid-cols-2">
        {catalog.collections.map((col) => (
          <Card key={col.slug} className="flex flex-col justify-between gap-4">
            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="accent">{col.category}</Badge>
                <Badge variant="success">{col.licenseStatus}</Badge>
              </div>
              <CardTitle>{locale === 'vi' ? col.titleVi : col.titleEn}</CardTitle>
              <CardDescription>
                {locale === 'vi' ? col.descriptionVi : col.descriptionEn}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button asChild size="sm">
                <Link href={`/study/${col.slug}`}>{t('startStudying')}</Link>
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Chinese Explorer integrated inside Discover (per UX & PRD decision) */}
      <Card id="explorer" className="grid gap-2 border-dashed">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden />
          <CardTitle>{t('explorerSectionTitle')}</CardTitle>
          <Badge variant="deferred">{tc('phase3')}</Badge>
        </div>
        <CardDescription>{t('explorerSectionDesc')}</CardDescription>
      </Card>
    </div>
  );
}
