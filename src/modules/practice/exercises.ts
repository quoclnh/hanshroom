import type { ExerciseType } from '@/modules/mastery/projector';

export type DeterministicExerciseType = Exclude<
  ExerciseType,
  'study_view' | 'self_graded_recall'
>;

export interface PracticeVocabCandidate {
  id: string;
  traditional: string;
  pinyin: string;
  meaningEn: string;
  meaningVi: string;
}

export interface PracticeSentenceCandidate {
  id: string;
  traditional: string;
  pinyin: string;
  translationEn: string;
  translationVi: string;
  targetWord: string;
  tokens: string[];
}

export interface ExercisePrompt {
  id: string;
  itemType: 'vocabulary' | 'sentence';
  itemId: string;
  exerciseType: DeterministicExerciseType;
  /** Always explicit for INV-7 honesty */
  isControlledProduction: boolean;
  prompt: string;
  promptSubtext?: string;
  options?: string[];
  scrambledTokens?: string[];
  expectedAnswer: string;
  expectedTokens?: string[];
}

function stableShuffle<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  let state = Math.abs(seed) || 1;
  for (let i = copy.length - 1; i > 0; i--) {
    state = (state * 1664525 + 1013904223) % 4294967296;
    const j = state % (i + 1);
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy;
}

export function buildRecognitionExercise(
  target: PracticeVocabCandidate,
  distractors: PracticeVocabCandidate[],
  locale: 'en' | 'vi',
  seed: number = 1
): ExercisePrompt {
  const meaningOf = (v: PracticeVocabCandidate) =>
    locale === 'vi' ? v.meaningVi : v.meaningEn;
  const correct = meaningOf(target);
  const pool = distractors
    .filter((d) => d.id !== target.id && meaningOf(d) !== correct)
    .slice(0, 3)
    .map(meaningOf);
  const options = stableShuffle([correct, ...pool], seed);

  return {
    id: `rec-${target.id}`,
    itemType: 'vocabulary',
    itemId: target.id,
    exerciseType: 'recognition',
    isControlledProduction: false,
    prompt: target.traditional,
    promptSubtext: target.pinyin,
    options,
    expectedAnswer: correct,
  };
}

export function buildRecallExercise(
  target: PracticeVocabCandidate,
  distractors: PracticeVocabCandidate[],
  locale: 'en' | 'vi',
  seed: number = 2
): ExercisePrompt {
  const meaning = locale === 'vi' ? target.meaningVi : target.meaningEn;
  const pool = distractors
    .filter((d) => d.id !== target.id && d.traditional !== target.traditional)
    .slice(0, 3)
    .map((d) => d.traditional);
  const options = stableShuffle([target.traditional, ...pool], seed);

  return {
    id: `rcl-${target.id}`,
    itemType: 'vocabulary',
    itemId: target.id,
    exerciseType: 'recall',
    isControlledProduction: false,
    prompt: meaning,
    options,
    expectedAnswer: target.traditional,
  };
}

export function buildContextExercise(
  sentence: PracticeSentenceCandidate,
  distractorTranslations: string[],
  locale: 'en' | 'vi',
  seed: number = 3
): ExercisePrompt {
  const correct =
    locale === 'vi' ? sentence.translationVi : sentence.translationEn;
  const options = stableShuffle(
    [correct, ...distractorTranslations.filter((t) => t !== correct).slice(0, 3)],
    seed
  );

  return {
    id: `ctx-${sentence.id}`,
    itemType: 'sentence',
    itemId: sentence.id,
    exerciseType: 'context',
    isControlledProduction: false,
    prompt: sentence.traditional,
    promptSubtext: sentence.targetWord,
    options,
    expectedAnswer: correct,
  };
}

export function buildControlledClozeExercise(
  sentence: PracticeSentenceCandidate,
  distractorWords: string[],
  locale: 'en' | 'vi',
  seed: number = 4
): ExercisePrompt {
  const blanked = sentence.traditional.includes(sentence.targetWord)
    ? sentence.traditional.replace(sentence.targetWord, '＿＿＿')
    : `${sentence.traditional}（＿＿＿）`;
  const hint =
    locale === 'vi' ? sentence.translationVi : sentence.translationEn;
  const options = stableShuffle(
    [
      sentence.targetWord,
      ...distractorWords
        .filter((w) => w !== sentence.targetWord)
        .slice(0, 3),
    ],
    seed
  );

  return {
    id: `clz-${sentence.id}`,
    itemType: 'sentence',
    itemId: sentence.id,
    exerciseType: 'controlled_cloze',
    isControlledProduction: true,
    prompt: blanked,
    promptSubtext: hint,
    options,
    expectedAnswer: sentence.targetWord,
  };
}

export function buildControlledReorderExercise(
  sentence: PracticeSentenceCandidate,
  locale: 'en' | 'vi',
  seed: number = 5
): ExercisePrompt {
  const baseTokens =
    sentence.tokens.length > 1
      ? sentence.tokens
      : sentence.traditional.replace(/[。！？，、,.!?]/g, '').split('').filter(Boolean);
  let scrambled = stableShuffle(baseTokens, seed);
  // Ensure scrambled order differs from expected order when possible
  if (
    baseTokens.length > 1 &&
    scrambled.join('') === baseTokens.join('')
  ) {
    scrambled = [...baseTokens.slice(1), baseTokens[0]!];
  }

  return {
    id: `reo-${sentence.id}`,
    itemType: 'sentence',
    itemId: sentence.id,
    exerciseType: 'controlled_reorder',
    isControlledProduction: true,
    prompt: locale === 'vi' ? sentence.translationVi : sentence.translationEn,
    scrambledTokens: scrambled,
    expectedAnswer: baseTokens.join(''),
    expectedTokens: baseTokens,
  };
}

function normalizeAnswer(input: string): string {
  return input
    .trim()
    .replace(/[\s。！？，、,.!?]+/g, '')
    .toLowerCase();
}

export function gradeExerciseResponse(
  exercise: ExercisePrompt,
  response: string | string[]
): {
  isCorrect: boolean;
  normalizedResponse: string;
  productionScope: 'controlled_only' | 'not_applicable';
} {
  const raw = Array.isArray(response) ? response.join('') : response;
  const normalizedResponse = normalizeAnswer(raw);
  const normalizedExpected = normalizeAnswer(exercise.expectedAnswer);

  return {
    isCorrect:
      normalizedResponse.length > 0 &&
      normalizedResponse === normalizedExpected,
    normalizedResponse,
    productionScope: exercise.isControlledProduction
      ? 'controlled_only'
      : 'not_applicable',
  };
}
