'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, ChevronUp, Tag } from 'lucide-react';
import { Card, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AudioPlayButton } from '@/components/audio-play-button';
import type {
  CatalogSentenceCard,
  CatalogVocabCard,
} from '@/modules/content/server-catalog';

export function StudyClient({
  items,
  sentences,
}: {
  items: CatalogVocabCard[];
  sentences: CatalogSentenceCard[];
}) {
  const t = useTranslations('study');
  const tc = useTranslations('common');
  const locale = useLocale() === 'vi' ? 'vi' : 'en';

  const isSentenceDeck = items.length === 0 && sentences.length > 0;
  const total = isSentenceDeck ? sentences.length : items.length;

  const [index, setIndex] = useState(0);
  const [showPinyin, setShowPinyin] = useState(true);
  const [showAllExamples, setShowAllExamples] = useState(false);
  const [done, setDone] = useState(false);

  if (done || total === 0) {
    return (
      <Card className="animate-rise mx-auto grid max-w-md justify-items-center gap-5 rounded-[2rem] p-10 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--pastel-mint)] text-[var(--status-success)]">
          <CheckCircle2 className="h-9 w-9" aria-hidden />
        </span>
        <CardTitle className="text-2xl font-extrabold">{t('completed')}</CardTitle>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/practice/session">
              {tc('continue')}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/discover">{tc('exit')}</Link>
          </Button>
        </div>
      </Card>
    );
  }

  const progressPct = Math.round(((index + 1) / total) * 100);
  const currentVocab = !isSentenceDeck ? items[index] : undefined;
  const currentSentence = isSentenceDeck ? sentences[index] : undefined;

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/discover">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            {tc('exit')}
          </Link>
        </Button>

        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#5240D4] to-[#7C66F5] transition-[width] duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <span className="text-xs font-bold tabular-nums text-[var(--text-secondary)]">
          {index + 1} / {total}
        </span>
      </div>

      <div className="glass-card animate-rise relative grid justify-items-center gap-5 overflow-hidden rounded-[2rem] px-6 py-10 text-center sm:px-10 sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-[#5240D4]/8 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-16 h-44 w-44 rounded-full bg-[#16A37A]/8 blur-2xl"
        />

        {currentVocab ? (
          <>
            <span className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-[var(--pastel-lavender)] px-3.5 py-1 text-xs font-semibold text-[var(--accent-primary)]">
              <Tag className="h-3 w-3" aria-hidden />
              {currentVocab.partOfSpeech ?? currentVocab.level ?? 'word'}
            </span>

            <div className="relative z-10 flex flex-wrap items-center justify-center gap-4">
              <p
                className="hanzi font-bold tracking-[0.04em] text-[var(--text-primary)]"
                style={{ fontSize: 'clamp(3.25rem, 8vw, 5rem)', lineHeight: 1.2 }}
                lang="zh-Hant-TW"
              >
                {currentVocab.traditional}
              </p>
              <AudioPlayButton
                audioUrl={null}
                fallbackText={currentVocab.traditional}
                playLabel={tc('playAudio')}
                slowLabel={tc('slowAudio')}
                unavailableLabel={tc('audioUnavailable')}
              />
            </div>

            {showPinyin && (
              <p className="relative z-10 rounded-full bg-[var(--surface-subtle)] px-4 py-1 text-lg font-medium text-[var(--accent-primary)]">
                {currentVocab.pinyin}
              </p>
            )}

            <div className="relative z-10 h-px w-12 rounded-full bg-[var(--border-subtle)]" />

            <p className="relative z-10 text-xl font-bold text-[var(--text-primary)]">
              {locale === 'vi' ? currentVocab.meaningVi : currentVocab.meaningEn}
            </p>

            {currentVocab.sinoVietnamese && (
              <p className="relative z-10 rounded-full bg-[var(--pastel-peach)] px-3 py-1 text-xs font-semibold text-[var(--status-warning)]">
                {t('sinoVietnamese')}: {currentVocab.sinoVietnamese}
              </p>
            )}

            {currentVocab.examples.length > 0 && (
              <div className="relative z-10 mt-2 grid w-full max-w-lg gap-2.5 text-left">
                {(showAllExamples
                  ? currentVocab.examples
                  : currentVocab.examples.slice(0, 1)
                ).map((ex) => (
                  <div
                    key={ex.id}
                    className="flex items-start justify-between gap-3 rounded-2xl bg-[var(--surface-subtle)]/80 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p
                        className="hanzi text-base font-medium leading-relaxed text-[var(--text-primary)]"
                        lang="zh-Hant-TW"
                      >
                        {ex.traditional}
                      </p>
                      {showPinyin && ex.pinyin && (
                        <p className="mt-0.5 text-xs font-medium text-[var(--accent-primary)]">
                          {ex.pinyin}
                        </p>
                      )}
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {locale === 'vi'
                          ? ex.translationVi || ex.translationEn
                          : ex.translationEn || ex.translationVi}
                      </p>
                    </div>
                    <AudioPlayButton
                      audioUrl={null}
                      fallbackText={ex.traditional}
                      enableShortcut={false}
                      compact
                      playLabel={tc('playAudio')}
                      slowLabel={tc('slowAudio')}
                      unavailableLabel={tc('audioUnavailable')}
                    />
                  </div>
                ))}
                {currentVocab.examples.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setShowAllExamples((v) => !v)}
                    className="press-spring mx-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-primary)] transition-colors hover:bg-[var(--pastel-lavender)]"
                  >
                    {showAllExamples ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden />
                        {t('showLessExamples')}
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden />
                        {t('showMoreExamples', {
                          count: currentVocab.examples.length - 1,
                        })}
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          currentSentence && (
            <>
              <span className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-[var(--pastel-sky)] px-3.5 py-1 text-xs font-semibold text-[var(--status-info)]">
                {currentSentence.grammarTags[0] ?? currentSentence.topic ?? 'grammar'}
              </span>

              <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
                <p
                  className="hanzi text-2xl font-bold leading-relaxed text-[var(--text-primary)] sm:text-3xl"
                  lang="zh-Hant-TW"
                >
                  {currentSentence.traditional}
                </p>
                <AudioPlayButton
                  audioUrl={null}
                  fallbackText={currentSentence.traditional}
                  playLabel={tc('playAudio')}
                  slowLabel={tc('slowAudio')}
                  unavailableLabel={tc('audioUnavailable')}
                />
              </div>

              {currentSentence.pinyin && (
                <p className="relative z-10 rounded-full bg-[var(--surface-subtle)] px-4 py-1 text-sm font-medium text-[var(--accent-primary)]">
                  {currentSentence.pinyin}
                </p>
              )}

              <p className="relative z-10 text-base text-[var(--text-secondary)]">
                {locale === 'vi'
                  ? currentSentence.translationVi
                  : currentSentence.translationEn}
              </p>
            </>
          )
        )}

        {currentVocab && (
          <div className="relative z-10 mt-1 flex items-center justify-center gap-2.5">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Pinyin
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={showPinyin}
              aria-label={showPinyin ? tc('hidePinyin') : tc('showPinyin')}
              onClick={() => setShowPinyin((v) => !v)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                showPinyin
                  ? 'bg-[var(--accent-primary)]'
                  : 'bg-[var(--border-subtle)] dark:bg-white/20'
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  showPinyin ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <Button
          variant="outline"
          size="lg"
          disabled={index === 0}
          onClick={() => {
            setShowAllExamples(false);
            setIndex((i) => Math.max(0, i - 1));
          }}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t('previousWord')}
        </Button>
        <Button
          size="lg"
          onClick={() => {
            setShowAllExamples(false);
            if (index + 1 >= total) {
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
