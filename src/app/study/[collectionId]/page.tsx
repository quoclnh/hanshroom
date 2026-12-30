'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Card, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AudioPlayButton } from '@/components/audio-play-button';
import { getFilteredSyntheticCatalog } from '@/modules/content/queries';

export default function StudyModePage() {
  const t = useTranslations('study');
  const tc = useTranslations('common');
  const locale = useLocale() === 'vi' ? 'vi' : 'en';
  const catalog = getFilteredSyntheticCatalog('private');
  const items = catalog.vocabulary;

  const [index, setIndex] = useState(0);
  const [showPinyin, setShowPinyin] = useState(true);
  const [done, setDone] = useState(false);

  const current = items[index];
  const gloss =
    current?.glosses.find((g) => g.locale === locale) ?? current?.glosses[0];
  const viGloss = current?.glosses.find((g) => g.locale === 'vi');

  if (done || !current) {
    return (
      <Card className="grid justify-items-center gap-5 py-14 text-center">
        <CheckCircle2
          className="h-10 w-10 text-[var(--status-success)]"
          strokeWidth={1.75}
          aria-hidden
        />
        <CardTitle className="text-xl">{t('completed')}</CardTitle>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <Button size="lg" asChild>
            <Link href="/practice/session">{tc('continue')}</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/discover">{tc('exit')}</Link>
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/discover">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            {tc('exit')}
          </Link>
        </Button>
        <span className="text-xs font-medium tabular-nums text-[var(--text-muted)]">
          {index + 1} / {items.length}
        </span>
      </div>

      {/* Museum-grade calm flashcard on warm rice paper */}
      <Card className="grid justify-items-center gap-5 px-6 py-14 text-center sm:px-10 sm:py-16">
        <span className="text-xs font-medium tracking-[0.04em] text-[var(--text-muted)]">
          {current.partOfSpeech ?? 'word'}
        </span>

        <p
          className="hanzi font-medium tracking-[0.08em] text-[var(--text-primary)]"
          style={{ fontSize: 'clamp(3.25rem, 8vw, 5rem)', lineHeight: 1.2 }}
          lang="zh-Hant-TW"
        >
          {current.traditional}
        </p>

        {showPinyin && (
          <p className="text-lg tracking-[0.01em] text-[var(--text-secondary)]">
            {current.pinyin}
          </p>
        )}

        <div className="my-1 h-px w-12 bg-[var(--border-subtle)]" aria-hidden />

        <p className="text-xl font-medium tracking-[-0.01em] text-[var(--text-primary)]">
          {gloss?.meaning}
        </p>

        {viGloss?.sinoVietnamese && (
          <p className="text-xs text-[var(--text-muted)]">
            {t('sinoVietnamese')}: {viGloss.sinoVietnamese}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <AudioPlayButton
            audioUrl={null}
            playLabel={tc('playAudio')}
            slowLabel={tc('slowAudio')}
            unavailableLabel={tc('audioUnavailable')}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPinyin((v) => !v)}
          >
            {showPinyin ? tc('hidePinyin') : tc('showPinyin')}
          </Button>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button
          size="lg"
          onClick={() => {
            if (index + 1 >= items.length) {
              setDone(true);
            } else {
              setIndex((i) => i + 1);
            }
          }}
        >
          {t('markStudied')}
        </Button>
      </div>
    </div>
  );
}
