'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { Card, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getFilteredSyntheticCatalog } from '@/modules/content/queries';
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

export default function PracticeSessionPage() {
  const t = useTranslations('practice');
  const tc = useTranslations('common');
  const locale = useLocale() === 'vi' ? 'vi' : 'en';

  const exercises = useMemo<ExercisePrompt[]>(() => {
    const catalog = getFilteredSyntheticCatalog('private');
    const vocab = catalog.vocabulary.map((v) => ({
      id: v.id ?? v.traditional,
      traditional: v.traditional,
      pinyin: v.pinyin,
      meaningEn: v.glosses.find((g) => g.locale === 'en')?.meaning ?? '',
      meaningVi: v.glosses.find((g) => g.locale === 'vi')?.meaning ?? '',
    }));
    const sentences = catalog.sentences.map((s) => ({
      id: s.id ?? s.traditional,
      traditional: s.traditional,
      pinyin: s.pinyin,
      translationEn:
        s.translations.find((tr) => tr.locale === 'en')?.translation ?? '',
      translationVi:
        s.translations.find((tr) => tr.locale === 'vi')?.translation ?? '',
      targetWord: s.targetWords[0] ?? '咖啡',
      tokens: s.traditional.includes('咖啡')
        ? ['你好，', '請問', '你要', '喝', '咖啡', '嗎？']
        : ['謝謝', '你', '今天', '來', '找我。'],
    }));

    return [
      buildRecognitionExercise(vocab[0]!, vocab, locale, 11),
      buildRecallExercise(vocab[1]!, vocab, locale, 22),
      buildContextExercise(
        sentences[0]!,
        [
          locale === 'vi'
            ? 'Cảm ơn bạn hôm nay đã đến tìm tôi.'
            : 'Thank you for coming to see me today.',
          locale === 'vi' ? 'Chúc ngủ ngon.' : 'Good night.',
        ],
        locale,
        33
      ),
      buildControlledClozeExercise(sentences[0]!, ['你好', '謝謝', '請'], locale, 44),
      buildControlledReorderExercise(sentences[1]!, locale, 55),
    ];
  }, [locale]);

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string>('');
  const [orderedTokens, setOrderedTokens] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [done, setDone] = useState(false);

  const current = exercises[index];
  const progressPct = Math.round(((index + 1) / Math.max(1, exercises.length)) * 100);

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
      current.exerciseType === 'controlled_reorder'
        ? orderedTokens
        : selected;
    const graded = gradeExerciseResponse(current, response);
    setFeedback(graded.isCorrect);
    if (graded.isCorrect) setCorrectCount((c) => c + 1);

    // Project MasteryState independently (local preview; persists via POST /api/v1/practice/reviews when DB configured)
    projectMasteryState(createInitialMasteryState(), {
      exerciseType: current.exerciseType,
      isCorrect: graded.isCorrect,
      occurredAt: new Date(),
    });
  };

  const handleRate = (rating: FsrsRatingValue) => {
    // Schedule next interval via ts-fsrs independently of mastery (INV-6)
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
      <Card className="animate-rise grid justify-items-center gap-5 rounded-[2rem] py-14 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--pastel-mint)] text-[var(--status-success)]">
          <CheckCircle2 className="h-9 w-9" strokeWidth={2} aria-hidden />
        </span>
        <CardTitle className="text-2xl">{t('sessionDone')}</CardTitle>
        <p className="rounded-full bg-[var(--pastel-lavender)] px-5 py-1.5 text-lg font-extrabold tabular-nums text-[var(--accent-primary)]">
          {correctCount} / {exercises.length}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button size="lg" asChild>
            <Link href="/progress">
              {tc('continue')}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/">{tc('exit')}</Link>
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-6">
      {/* Crisp top progress bar */}
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/practice">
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
            {index + 1} / {exercises.length}
          </span>
        </div>
      </div>

      {/* Rounded-3xl Floating Exercise Card */}
      <Card className="animate-rise grid gap-7 rounded-[2rem] bg-[var(--surface-card)]/90 p-6 shadow-[0_18px_48px_rgba(45,31,122,0.08)] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
          <Badge variant={current.isControlledProduction ? 'warning' : 'accent'}>
            {modeLabel(current.exerciseType)}
          </Badge>
          {current.isControlledProduction && (
            <span className="text-xs text-[var(--text-muted)]">
              {t('controlledCaveat')}
            </span>
          )}
        </div>

        <div className="grid gap-2.5 py-4 text-center">
          <p
            className="hanzi text-3xl font-semibold leading-relaxed tracking-[0.04em] text-[var(--text-primary)] sm:text-4xl"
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

        {/* Multiple choice with numbered option pills (1, 2, 3, 4) */}
        {current.options && (
          <div className="grid gap-3">
            {current.options.map((opt, optIdx) => {
              const isSelected = selected === opt;
              const isExpected = opt === current.expectedAnswer;
              const showRight = feedback !== null && isExpected;
              const showWrong = feedback === false && isSelected && !isExpected;

              let optionClasses =
                'border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]/40 hover:bg-[var(--pastel-lavender)]/40';
              let pillClasses =
                'bg-[var(--surface-subtle)] text-[var(--text-secondary)]';

              if (showRight) {
                optionClasses =
                  'border-[var(--status-success)] bg-[var(--pastel-mint)] text-[var(--status-success)]';
                pillClasses = 'bg-[var(--status-success)] text-white';
              } else if (showWrong) {
                optionClasses =
                  'border-[var(--status-error)] bg-[#FDECEF] text-[var(--status-error)] dark:bg-[#F47287]/18';
                pillClasses = 'bg-[var(--status-error)] text-white';
              } else if (isSelected) {
                optionClasses =
                  'border-[var(--accent-primary)] bg-[var(--pastel-lavender)] text-[var(--accent-primary)] shadow-[0_6px_16px_rgba(82,64,212,0.12)]';
                pillClasses =
                  'bg-gradient-to-br from-[#5240D4] to-[#6E56F0] text-white';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={feedback !== null}
                  onClick={() => setSelected(opt)}
                  className={`press-spring flex min-h-[54px] w-full cursor-pointer items-center gap-3.5 rounded-2xl border-2 px-4 py-3 text-left text-sm font-semibold transition-all disabled:cursor-default ${optionClasses}`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums transition-colors ${pillClasses}`}
                  >
                    {optIdx + 1}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {showRight && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--status-success)]" aria-hidden />
                  )}
                  {showWrong && (
                    <XCircle className="h-5 w-5 shrink-0 text-[var(--status-error)]" aria-hidden />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Token reorder (controlled_reorder) */}
        {current.scrambledTokens && (
          <div className="grid gap-4">
            <div
              className="hanzi min-h-[60px] rounded-2xl border-2 border-dashed border-[var(--accent-primary)]/25 bg-[var(--pastel-lavender)]/35 p-4 text-lg font-medium text-[var(--text-primary)]"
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
            className="grid gap-4 rounded-2xl bg-[var(--surface-subtle)]/55 p-5"
            aria-live="polite"
          >
            <div className="flex items-center gap-2.5">
              {feedback ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--status-success)]" aria-hidden />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-[var(--status-error)]" aria-hidden />
              )}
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
            </div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              {t('rateRecall')}
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Button
                variant="outline"
                size="sm"
                className="border-[var(--status-error)]/30 text-[var(--status-error)] hover:bg-[#FDECEF]"
                onClick={() => handleRate(1)}
              >
                {t('ratingAgain')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-[var(--status-warning)]/30 text-[var(--status-warning)] hover:bg-[var(--pastel-peach)]"
                onClick={() => handleRate(2)}
              >
                {t('ratingHard')}
              </Button>
              <Button variant="default" size="sm" onClick={() => handleRate(3)}>
                {t('ratingGood')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-[var(--status-success)]/30 bg-[var(--pastel-mint)]/60 text-[var(--status-success)] hover:bg-[var(--pastel-mint)]"
                onClick={() => handleRate(4)}
              >
                {t('ratingEasy')}
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
