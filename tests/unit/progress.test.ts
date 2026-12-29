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

  it('bridges streak across planned rest day without consuming recovery credit (INV-10)', () => {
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
    expect(rest.lastQualifyingDate).toBe('2026-12-30');
    expect(rest.recoveryCreditsRemaining).toBe(1);

    const nextActive = applyQualifyingDayToStreak(rest, '2026-12-31', {
      isRestDay: false,
      weeklyActiveDays: 5,
    });
    expect(nextActive.currentStreakDays).toBe(6);
    expect(nextActive.longestStreakDays).toBe(6);
    expect(nextActive.lastQualifyingDate).toBe('2026-12-31');
    expect(nextActive.recoveryCreditsRemaining).toBe(1);
    expect(nextActive.status).toBe('active');
  });

  it('keeps lastQualifyingDate null when brand-new user takes a rest day (INV-10)', () => {
    const initial = {
      currentStreakDays: 0,
      longestStreakDays: 0,
      lastQualifyingDate: null,
      weeklyActiveDays: 0,
      recoveryCreditsRemaining: 1,
      status: 'active' as const,
    };
    const rest = applyQualifyingDayToStreak(initial, '2026-12-30', {
      isRestDay: true,
      weeklyActiveDays: 0,
    });
    expect(rest.currentStreakDays).toBe(0);
    expect(rest.lastQualifyingDate).toBeNull();
    expect(rest.status).toBe('rest_day');
  });
});
