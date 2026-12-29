import {
  createEmptyCard,
  fsrs,
  generatorParameters,
  Rating,
  State,
  type Card,
  type Grade,
} from 'ts-fsrs';
import { INITIAL_LEARNING_DEFAULTS } from '@/config/learning-defaults';

export type FsrsCardStateName = 'new' | 'learning' | 'review' | 'relearning';
export type FsrsRatingValue = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export interface PersistedFsrsState {
  state: FsrsCardStateName;
  dueAt: Date;
  stability: number;
  difficulty: number;
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  lastReviewAt: Date | null;
  fsrsVersion: string;
}

const STATE_TO_NAME: Record<State, FsrsCardStateName> = {
  [State.New]: 'new',
  [State.Learning]: 'learning',
  [State.Review]: 'review',
  [State.Relearning]: 'relearning',
};

const NAME_TO_STATE: Record<FsrsCardStateName, State> = {
  new: State.New,
  learning: State.Learning,
  review: State.Review,
  relearning: State.Relearning,
};

const RATING_MAP: Record<FsrsRatingValue, Grade> = {
  1: Rating.Again,
  2: Rating.Hard,
  3: Rating.Good,
  4: Rating.Easy,
};

export function createInitialFsrsState(now: Date = new Date()): PersistedFsrsState {
  const empty = createEmptyCard(now);
  return {
    state: 'new',
    dueAt: empty.due,
    stability: empty.stability,
    difficulty: empty.difficulty,
    elapsedDays: empty.elapsed_days,
    scheduledDays: empty.scheduled_days,
    reps: empty.reps,
    lapses: empty.lapses,
    lastReviewAt: null,
    fsrsVersion: 'ts-fsrs-4.5',
  };
}

function toTsFsrsCard(persisted: PersistedFsrsState): Card {
  return {
    due: persisted.dueAt,
    stability: persisted.stability,
    difficulty: persisted.difficulty,
    elapsed_days: persisted.elapsedDays,
    scheduled_days: persisted.scheduledDays,
    reps: persisted.reps,
    lapses: persisted.lapses,
    state: NAME_TO_STATE[persisted.state],
    last_review: persisted.lastReviewAt ?? undefined,
  };
}

/**
 * Pure FSRS scheduler strictly governing WHEN to review next (INV-6).
 * Does NOT compute or store mastery scores.
 */
export function scheduleNextFsrsState(
  current: PersistedFsrsState | null,
  rating: FsrsRatingValue,
  now: Date = new Date(),
  targetRetention: number = INITIAL_LEARNING_DEFAULTS.fsrsTargetRetention
): PersistedFsrsState {
  const safeRetention = Math.min(0.99, Math.max(0.7, targetRetention));
  const params = generatorParameters({
    request_retention: safeRetention,
    enable_fuzz: false, // Deterministic scheduling for reproducibility & tests
  });
  const scheduler = fsrs(params);
  const card = toTsFsrsCard(current ?? createInitialFsrsState(now));
  const record = scheduler.next(card, now, RATING_MAP[rating]);
  const next = record.card;

  return {
    state: STATE_TO_NAME[next.state],
    dueAt: next.due,
    stability: next.stability,
    difficulty: next.difficulty,
    elapsedDays: next.elapsed_days,
    scheduledDays: next.scheduled_days,
    reps: next.reps,
    lapses: next.lapses,
    lastReviewAt: next.last_review ?? now,
    fsrsVersion: 'ts-fsrs-4.5',
  };
}

export function previewFsrsIntervals(
  current: PersistedFsrsState | null,
  now: Date = new Date(),
  targetRetention: number = INITIAL_LEARNING_DEFAULTS.fsrsTargetRetention
): Record<FsrsRatingValue, Date> {
  return {
    1: scheduleNextFsrsState(current, 1, now, targetRetention).dueAt,
    2: scheduleNextFsrsState(current, 2, now, targetRetention).dueAt,
    3: scheduleNextFsrsState(current, 3, now, targetRetention).dueAt,
    4: scheduleNextFsrsState(current, 4, now, targetRetention).dueAt,
  };
}
