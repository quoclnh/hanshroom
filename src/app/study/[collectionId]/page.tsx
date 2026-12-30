'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Card, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
  const progressPct = Math.round(((index + 1) / Math.max(1, items.length)) * 100);

  if (done || !current) {
    return (
      <Card className="animate-rise grid justify-items-center gap-5 rounded-[2rem] py-14 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--pastel-mint)] text-[var(--status-success)]">
          <CheckCircle2 className="h-9 w-9" strokeWidth={2} aria-hidden />
        </span>
        <CardTitle className="text-2xl">{t('completed')}</CardTitle>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button size="lg" asChild>
            <Link href="/practice/session">
              {tc('continue')}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/discover">{tc('exit')}</Link>
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="relative grid gap-6">
      {/* Subtle pastel ambient glow behind the floating flashcard */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[var(--mesh-indigo)] blur-3xl"
      />

      <div className="relative z-10 flex items-center justify-between gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/discover">
            <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden />
            {tc('exit')}
          </Link>
        </Button>

        <div className="flex flex-1 items-center gap-3">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#5240D4] to-[#6E56F0] transition-[width] duration-500 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="shrink-0 text-xs font-bold tabular-nums text-[var(--text-muted)]">
            {index + 1} / {items.length}
          </span>
        </div>
      </div>

      {/* Joyful floating rounded-[2rem] flashcard */}
      <div className="glass-card animate-rise relative z-10 grid justify-items-center gap-5 rounded-[2rem] bg-[var(--surface-card)]/92 px-6 py-14 text-center shadow-[0_18px_48px_rgba(45,31,122,0.10)] sm:px-10 sm:py-16">
        <Badge variant="accent">{current.partOfSpeech ?? 'word'}</Badge>

        <p
          className="hanzi font-semibold tracking-[0.06em] text-[var(--text-primary)]"
          style={{ fontSize: 'clamp(3.25rem, 8vw, 5rem)', lineHeight: 1.2 }}
          lang="zh-Hant-TW"
        >
          {current.traditional}
        </p>

        {showPinyin && (
          <p className="rounded-full bg-[var(--pastel-lavender)]/80 px-4 py-1 text-lg font-medium tracking-[0.02em] text-[var(--accent-primary)]">
            {current.pinyin}
          </p>
        )}

        <div className="my-1 h-1 w-12 rounded-full bg-[var(--surface-subtle)]" aria-hidden />

        <p className="text-2xl font-bold tracking-[-0.015em] text-[var(--text-primary)]">
          {gloss?.meaning}
        </p>

        {viGloss?.sinoVietnamese && (
          <p className="rounded-full bg-[var(--pastel-peach)]/75 px-3.5 py-1 text-xs font-semibold text-[var(--status-warning)]">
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
            variant="secondary"
            size="sm"
            onClick={() => setShowPinyin((v) => !v)}
          >
            {showPinyin ? tc('hidePinyin') : tc('showPinyin')}
          </Button>
        </div>
      </div>

      <div className="relative z-10 flex justify-end">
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
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Button>
      </div>
    </div>
  );
}
