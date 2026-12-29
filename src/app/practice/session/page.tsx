'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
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
      <Card className="grid justify-items-center gap-4 py-10 text-center">
        <CheckCircle2
          className="h-10 w-10 text-[var(--status-success)]"
          aria-hidden
        />
        <CardTitle>{t('sessionDone')}</CardTitle>
        <p className="text-sm tabular-nums text-[var(--text-secondary)]">
          {correctCount} / {exercises.length}
        </p>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/progress">{tc('continue')}</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/">{tc('exit')}</Link>
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-5">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/practice">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            {tc('exit')}
          </Link>
        </Button>
        <span className="text-xs font-medium tabular-nums text-[var(--text-secondary)]">
          {index + 1} / {exercises.length}
        </span>
      </div>

      <Card className="grid gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={current.isControlledProduction ? 'warning' : 'accent'}>
            {modeLabel(current.exerciseType)}
          </Badge>
          {current.isControlledProduction && (
            <span className="text-xs text-[var(--text-muted)]">
              {t('controlledCaveat')}
            </span>
          )}
        </div>

        <div className="grid gap-1 text-center">
          <p
            className="hanzi text-3xl font-medium leading-relaxed text-[var(--text-primary)]"
            lang="zh-Hant-TW"
          >
            {current.prompt}
          </p>
          {current.promptSubtext && (
            <p className="text-sm text-[var(--text-secondary)]">
              {current.promptSubtext}
            </p>
          )}
        </div>

        {/* Multiple choice (recognition / recall / context / controlled_cloze) */}
        {current.options && (
          <div className="grid gap-2">
            {current.options.map((opt) => (
              <Button
                key={opt}
                type="button"
                variant={selected === opt ? 'default' : 'outline'}
                className="justify-start text-left"
                disabled={feedback !== null}
                onClick={() => setSelected(opt)}
              >
                {opt}
              </Button>
            ))}
          </div>
        )}

        {/* Token reorder (controlled_reorder) */}
        {current.scrambledTokens && (
          <div className="grid gap-3">
            <div className="min-h-[52px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 text-lg hanzi" lang="zh-Hant-TW">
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
          <div className="grid gap-3" aria-live="polite">
            <p
              className={`text-sm font-medium ${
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
            <p className="text-xs text-[var(--text-secondary)]">
              {t('rateRecall')}
            </p>
            <div className="grid grid-cols-4 gap-2">
              <Button variant="outline" size="sm" onClick={() => handleRate(1)}>
                {t('ratingAgain')}
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleRate(2)}>
                {t('ratingHard')}
              </Button>
              <Button variant="default" size="sm" onClick={() => handleRate(3)}>
                {t('ratingGood')}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleRate(4)}>
                {t('ratingEasy')}
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
