'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, X } from 'lucide-react';
import { Card, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  buildContextExercise,
  buildControlledClozeExercise,
  buildControlledReorderExercise,
  buildRecallExercise,
  buildRecognitionExercise,
  gradeExerciseResponse,
  type ExercisePrompt,
} from '@/modules/practice/exercises';
import {
  createInitialFsrsState,
  scheduleNextFsrsState,
  type FsrsRatingValue,
} from '@/modules/fsrs/engine';
import {
  createInitialMasteryState,
  projectMasteryState,
} from '@/modules/mastery/projector';
import type {
  CatalogSentenceCard,
  CatalogVocabCard,
} from '@/modules/content/server-catalog';

export function PracticeSessionClient({
  vocabItems,
  sentenceItems,
}: {
  vocabItems: CatalogVocabCard[];
  sentenceItems: CatalogSentenceCard[];
}) {
  const t = useTranslations('practice');
  const tc = useTranslations('common');
  const locale = useLocale() === 'vi' ? 'vi' : 'en';

  const exercises = useMemo<ExercisePrompt[]>(() => {
    const vocab = vocabItems.map((v) => ({
      id: v.id,
      traditional: v.traditional,
      pinyin: v.pinyin,
      meaningEn: v.meaningEn,
      meaningVi: v.meaningVi,
    }));

    const out: ExercisePrompt[] = [];
    if (vocab.length >= 2) {
      out.push(buildRecognitionExercise(vocab[0]!, vocab, locale, 11));
      out.push(buildRecallExercise(vocab[1]!, vocab, locale, 22));
    }

    const firstEx = vocabItems.find((v) => v.examples.length > 0);
    if (firstEx && firstEx.examples[0]) {
      const ex = firstEx.examples[0];
      const sent = {
        id: ex.id,
        traditional: ex.traditional,
        pinyin: '',
        translationEn: ex.translationEn || firstEx.meaningEn,
        translationVi: ex.translationVi || ex.translationEn || firstEx.meaningVi,
        targetWord: firstEx.traditional,
        tokens: ex.traditional.replace(/[。！？，、,.!?]/g, '').split('').filter(Boolean).slice(0, 8),
      };
      const distractors = sentenceItems
        .filter((s) => s.id !== ex.id)
        .map((s) => (locale === 'vi' ? s.translationVi : s.translationEn))
        .filter(Boolean)
        .slice(0, 3);
      out.push(buildContextExercise(sent, distractors, locale, 33));
      out.push(
        buildControlledClozeExercise(
          sent,
          vocab.slice(0, 4).map((v) => v.traditional),
          locale,
          44
        )
      );
      out.push(buildControlledReorderExercise(sent, locale, 55));
    }

    return out;
  }, [vocabItems, sentenceItems, locale]);

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string>('');
  const [orderedTokens, setOrderedTokens] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [done, setDone] = useState(false);

  const current = exercises[index];

  const modeLabel = (type: ExercisePrompt['exerciseType']) => {
    switch (type) {
      case 'recognition':
        return t('modeRecognition');
      case 'recall':
        return t('modeRecall');
      case 'context':
        return t('modeContext');
      case 'controlled_cloze':
        return t('modeControlledCloze');
      case 'controlled_reorder':
        return t('modeControlledReorder');
    }
  };

  const handleCheck = () => {
    if (!current) return;
    const response =
      current.exerciseType === 'controlled_reorder' ? orderedTokens : selected;
    const graded = gradeExerciseResponse(current, response);
    setFeedback(graded.isCorrect);
    if (graded.isCorrect) setCorrectCount((c) => c + 1);

    projectMasteryState(createInitialMasteryState(), {
      exerciseType: current.exerciseType,
      isCorrect: graded.isCorrect,
      occurredAt: new Date(),
    });
  };

  const handleRate = (rating: FsrsRatingValue) => {
    scheduleNextFsrsState(createInitialFsrsState(), rating, new Date());
    setFeedback(null);
    setSelected('');
    setOrderedTokens([]);
    if (index + 1 >= exercises.length) {
      setDone(true);
    } else {
      setIndex((i) => i + 1);
    }
  };

  if (done || !current) {
    return (
      <Card className="animate-rise mx-auto grid max-w-md justify-items-center gap-5 rounded-[2rem] p-10 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--pastel-mint)] text-[var(--status-success)]">
          <CheckCircle2 className="h-9 w-9" aria-hidden />
        </span>
        <CardTitle className="text-2xl font-extrabold">
          {t('sessionDone')}
        </CardTitle>
        <p className="rounded-full bg-[var(--pastel-lavender)] px-5 py-2 text-lg font-extrabold tabular-nums text-[var(--accent-primary)]">
          {correctCount} / {exercises.length}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/progress">
              {tc('continue')}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/">{tc('exit')}</Link>
          </Button>
        </div>
      </Card>
    );
  }

  const progressPct = Math.round(((index + 1) / exercises.length) * 100);

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/practice">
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
          {index + 1} / {exercises.length}
        </span>
      </div>

      <div className="glass-card animate-rise grid gap-6 rounded-[2rem] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-4">
          <Badge variant={current.isControlledProduction ? 'warning' : 'accent'}>
            {modeLabel(current.exerciseType)}
          </Badge>
          {current.isControlledProduction && (
            <span className="text-xs text-[var(--text-muted)]">
              {t('controlledCaveat')}
            </span>
          )}
        </div>

        <div className="grid gap-1.5 py-2 text-center">
          <p
            className="hanzi text-3xl font-bold leading-relaxed text-[var(--text-primary)] sm:text-4xl"
            lang="zh-Hant-TW"
          >
            {current.prompt}
          </p>
          {current.promptSubtext && (
            <p className="text-sm font-medium text-[var(--text-secondary)]">
              {current.promptSubtext}
            </p>
          )}
        </div>

        {current.options && (
          <div className="grid gap-2.5">
            {current.options.map((opt, optIdx) => {
              const isSelected = selected === opt;
              const isExpected = opt === current.expectedAnswer;
              let rowStyle =
                'border-[var(--border-subtle)] bg-white/80 text-[var(--text-primary)] hover:border-[var(--accent-primary)]/40 hover:bg-[var(--pastel-lavender)]/40 dark:bg-white/6';
              let keyStyle =
                'bg-[var(--surface-subtle)] text-[var(--text-secondary)]';

              if (feedback !== null) {
                if (isExpected) {
                  rowStyle =
                    'border-[var(--status-success)] bg-[var(--pastel-mint)] text-[var(--text-primary)]';
                  keyStyle = 'bg-[var(--status-success)] text-white';
                } else if (isSelected && !feedback) {
                  rowStyle =
                    'border-[var(--status-error)] bg-red-50 text-[var(--text-primary)] dark:bg-red-950/40';
                  keyStyle = 'bg-[var(--status-error)] text-white';
                }
              } else if (isSelected) {
                rowStyle =
                  'border-[var(--accent-primary)] bg-[var(--pastel-lavender)] text-[var(--text-primary)]';
                keyStyle = 'bg-[var(--accent-primary)] text-white';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={feedback !== null}
                  onClick={() => setSelected(opt)}
                  className={`press-spring flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-left text-sm font-semibold transition-all disabled:cursor-default ${rowStyle}`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums transition-colors ${keyStyle}`}
                    >
                      {feedback !== null && isExpected ? (
                        <Check className="h-3.5 w-3.5" aria-hidden />
                      ) : feedback !== null && isSelected && !feedback ? (
                        <X className="h-3.5 w-3.5" aria-hidden />
                      ) : (
                        optIdx + 1
                      )}
                    </span>
                    <span>{opt}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {current.scrambledTokens && (
          <div className="grid gap-3">
            <div
              className="hanzi min-h-[60px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/80 p-4 text-lg font-medium"
              lang="zh-Hant-TW"
            >
              {orderedTokens.join(' ') || '…'}
            </div>
            <div className="flex flex-wrap gap-2">
              {current.scrambledTokens.map((tok, tokIdx) => {
                const used = orderedTokens.includes(tok);
                return (
                  <Button
                    key={`${tok}-${tokIdx}`}
                    type="button"
                    size="sm"
                    variant={used ? 'secondary' : 'outline'}
                    disabled={feedback !== null || used}
                    onClick={() => setOrderedTokens((prev) => [...prev, tok])}
                  >
                    <span className="hanzi text-base" lang="zh-Hant-TW">
                      {tok}
                    </span>
                  </Button>
                );
              })}
              {orderedTokens.length > 0 && feedback === null && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setOrderedTokens([])}
                >
                  {tc('cancel')}
                </Button>
              )}
            </div>
          </div>
        )}

        {feedback === null ? (
          <Button
            size="lg"
            className="w-full"
            onClick={handleCheck}
            disabled={
              current.exerciseType === 'controlled_reorder'
                ? orderedTokens.length === 0
                : !selected
            }
          >
            {t('checkAnswer')}
          </Button>
        ) : (
          <div
            className="grid gap-4 rounded-2xl bg-[var(--surface-subtle)]/80 p-4"
            aria-live="polite"
          >
            <p
              className={`text-sm font-bold ${
                feedback
                  ? 'text-[var(--status-success)]'
                  : 'text-[var(--status-error)]'
              }`}
            >
              {feedback ? t('correct') : t('incorrect')} —{' '}
              <span className="hanzi" lang="zh-Hant-TW">
                {current.expectedAnswer}
              </span>
            </p>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              {t('rateRecall')}
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Button variant="outline" size="sm" onClick={() => handleRate(1)}>
                {t('ratingAgain')}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleRate(2)}>
                {t('ratingHard')}
              </Button>
              <Button variant="default" size="sm" onClick={() => handleRate(3)}>
                {t('ratingGood')}
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleRate(4)}>
                {t('ratingEasy')}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
