import { getRingTargetsForMinutes } from '@/config/learning-defaults';
import type { ExerciseType } from '@/modules/mastery/projector';

export interface DailyProgressState {
  localDate: string; // YYYY-MM-DD in user's configured IANA timezone
  learnCount: number;
  learnTarget: number;
  practiceCount: number;
  practiceTarget: number;
  rememberSuccessCount: number;
  rememberAttemptCount: number;
  rememberTarget: number;
  activeDurationMs: number;
  isRestDay: boolean;
}

export interface StreakStateSnapshot {
  currentStreakDays: number;
  longestStreakDays: number;
  lastQualifyingDate: string | null;
  weeklyActiveDays: number;
  recoveryCreditsRemaining: number;
  status: 'active' | 'rest_day' | 'recovering' | 'reset';
}

export function formatLocalDateInTimezone(
  date: Date,
  timeZone: string = 'UTC'
): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(date); // YYYY-MM-DD
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function createInitialDailyProgress(
  localDate: string,
  dailyTimeMinutes: number
): DailyProgressState {
  const targets = getRingTargetsForMinutes(dailyTimeMinutes);
  return {
    localDate,
    learnCount: 0,
    learnTarget: targets.learn,
    practiceCount: 0,
    practiceTarget: targets.practice,
    rememberSuccessCount: 0,
    rememberAttemptCount: 0,
    rememberTarget: targets.remember,
    activeDurationMs: 0,
    isRestDay: false,
  };
}

/**
 * Updates daily Learning Rings while enforcing INV-9:
 * - `Learn` advances on `study_view`.
 * - `Practice` advances on active practice/review attempts.
 * - `Remember` advances ONLY on successful recall/retention observations.
 */
export function applyEventToDailyProgress(
  current: DailyProgressState,
  event: {
    exerciseType: ExerciseType;
    isCorrect: boolean | null;
    responseMs?: number;
  }
): DailyProgressState {
  const next: DailyProgressState = { ...current };
  const clampedMs = Math.min(Math.max(event.responseMs ?? 0, 0), 120_000);
  next.activeDurationMs += clampedMs;

  if (event.exerciseType === 'study_view') {
    next.learnCount += 1;
    return next;
  }

  next.practiceCount += 1;

  if (event.isCorrect !== null) {
    next.rememberAttemptCount += 1;
    // INV-9: Remember ring ONLY advances on successful recall observations
    if (event.isCorrect === true) {
      next.rememberSuccessCount += 1;
    }
  }

  return next;
}

export function computeRingPercent(current: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((current / target) * 100));
}

function diffDays(dateA: string, dateB: string): number {
  const a = Date.parse(`${dateA}T00:00:00Z`);
  const b = Date.parse(`${dateB}T00:00:00Z`);
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

/**
 * Updates Flexible Streak state honoring planned rest days (INV-10).
 * Never harshly penalizes a planned rest day.
 */
export function applyQualifyingDayToStreak(
  current: StreakStateSnapshot,
  localDate: string,
  options: { isRestDay: boolean; weeklyActiveDays: number }
): StreakStateSnapshot {
  const next: StreakStateSnapshot = {
    ...current,
    weeklyActiveDays: options.weeklyActiveDays,
  };

  if (options.isRestDay) {
    // INV-10: Planned rest day preserves streak cleanly.
    // Only advance lastQualifyingDate when currentStreakDays > 0 so a brand-new
    // user with 0 streak doesn't jump ahead on the next active day.
    next.status = 'rest_day';
    if (
      current.currentStreakDays > 0 &&
      (!current.lastQualifyingDate ||
        diffDays(current.lastQualifyingDate, localDate) > 0)
    ) {
      next.lastQualifyingDate = localDate;
    }
    return next;
  }

  if (!current.lastQualifyingDate) {
    next.currentStreakDays = 1;
    next.longestStreakDays = Math.max(1, current.longestStreakDays);
    next.lastQualifyingDate = localDate;
    next.status = 'active';
    return next;
  }

  const gap = diffDays(current.lastQualifyingDate, localDate);
  if (gap <= 0) {
    next.status = 'active';
    return next;
  }

  if (gap === 1) {
    next.currentStreakDays += 1;
    next.longestStreakDays = Math.max(
      next.longestStreakDays,
      next.currentStreakDays
    );
    next.lastQualifyingDate = localDate;
    next.status = 'active';
    return next;
  }

  // Flexible recovery: preserve streak if user returns within 1 missed day using recovery credit
  if (gap === 2 && current.recoveryCreditsRemaining > 0) {
    next.currentStreakDays += 1;
    next.longestStreakDays = Math.max(
      next.longestStreakDays,
      next.currentStreakDays
    );
    next.lastQualifyingDate = localDate;
    next.recoveryCreditsRemaining -= 1;
    next.status = 'recovering';
    return next;
  }

  next.currentStreakDays = 1;
  next.lastQualifyingDate = localDate;
  next.status = 'active';
  return next;
}
