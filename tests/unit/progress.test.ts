import { describe, expect, it } from 'vitest';
import {
  applyEventToDailyProgress,
  applyQualifyingDayToStreak,
  createInitialDailyProgress,
} from '@/modules/progress/engine';

describe('Learning Rings & Flexible Streaks (E05, INV-9, INV-10)', () => {
  it('advances Remember ring ONLY on successful recall observations (INV-9)', () => {
    let day = createInitialDailyProgress('2026-12-30', 15);
    day = applyEventToDailyProgress(day, { exerciseType: 'study_view', isCorrect: null });
    expect(day.learnCount).toBe(1);
    expect(day.practiceCount).toBe(0);

    day = applyEventToDailyProgress(day, { exerciseType: 'recall', isCorrect: false });
    expect(day.practiceCount).toBe(1);
    expect(day.rememberAttemptCount).toBe(1);
    expect(day.rememberSuccessCount).toBe(0);

    day = applyEventToDailyProgress(day, { exerciseType: 'recall', isCorrect: true });
    expect(day.practiceCount).toBe(2);
    expect(day.rememberSuccessCount).toBe(1);
  });

  it('preserves streak on planned rest day (INV-10)', () => {
    const initial = {
      currentStreakDays: 5,
      longestStreakDays: 5,
      lastQualifyingDate: '2026-12-29',
      weeklyActiveDays: 4,
      recoveryCreditsRemaining: 1,
      status: 'active' as const,
    };
    const rest = applyQualifyingDayToStreak(initial, '2026-12-30', {
      isRestDay: true,
      weeklyActiveDays: 4,
    });
    expect(rest.currentStreakDays).toBe(5);
    expect(rest.status).toBe('rest_day');
  });
});
