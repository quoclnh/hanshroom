import { NextResponse } from 'next/server';
import { z } from 'zod';
import { and, eq } from 'drizzle-orm';
import { getAuthenticatedUser } from '@/modules/auth/provider';
import { getDb, isDatabaseConfigured } from '@/db';
import { dailyProgress, streakStates, userPreferences } from '@/db/schema';
import {
  applyQualifyingDayToStreak,
  createInitialDailyProgress,
  formatLocalDateInTimezone,
  type StreakStateSnapshot,
} from '@/modules/progress/engine';
import { INITIAL_LEARNING_DEFAULTS } from '@/config/learning-defaults';

function isValidCalendarDate(dateStr: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function diffCalendarDays(dateA: string, dateB: string): number {
  const a = Date.parse(`${dateA}T00:00:00Z`);
  const b = Date.parse(`${dateB}T00:00:00Z`);
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

const restDaySchema = z.object({
  isRestDay: z.boolean(),
  localDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'localDate must be YYYY-MM-DD')
    .refine(isValidCalendarDate, 'localDate must be a real calendar date')
    .optional(),
});

function createDefaultStreakState(): StreakStateSnapshot {
  return {
    currentStreakDays: 0,
    longestStreakDays: 0,
    lastQualifyingDate: null,
    weeklyActiveDays: 0,
    recoveryCreditsRemaining: 1,
    status: 'active',
  };
}

/**
 * Sets or clears a planned rest day for the authenticated user (INV-8, INV-10).
 * Planned rest days preserve Flexible Streaks cleanly.
 */
export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = restDaySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const input = parsed.data;

  if (!isDatabaseConfigured()) {
    const todayLocal = formatLocalDateInTimezone(
      new Date(),
      INITIAL_LEARNING_DEFAULTS.defaultTimezone
    );
    const localDate = input.localDate ?? todayLocal;
    if (Math.abs(diffCalendarDays(todayLocal, localDate)) > 1) {
      return NextResponse.json(
        { error: 'localDate must be within ±1 day of today in your timezone' },
        { status: 400 }
      );
    }
    const nextDaily = {
      ...createInitialDailyProgress(localDate, 15),
      isRestDay: input.isRestDay,
    };
    const hasQualifyingActivity =
      nextDaily.learnCount > 0 || nextDaily.practiceCount > 0;
    const baseStreak = createDefaultStreakState();
    const nextStreak =
      input.isRestDay || hasQualifyingActivity
        ? applyQualifyingDayToStreak(baseStreak, localDate, {
            isRestDay: input.isRestDay,
            weeklyActiveDays: 0,
          })
        : baseStreak;
    return NextResponse.json({
      persisted: false,
      localDate,
      isRestDay: input.isRestDay,
      dailyProgress: nextDaily,
      streakState: nextStreak,
    });
  }

  const db = getDb();
  const result = await db.transaction(async (tx) => {
    const [prefs] = await tx
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, user.id))
      .limit(1);

    const timeZone = prefs?.timezone ?? INITIAL_LEARNING_DEFAULTS.defaultTimezone;
    const dailyMinutes = prefs?.dailyTimeMinutes ?? 15;
    const todayLocal = formatLocalDateInTimezone(new Date(), timeZone);
    const localDate = input.localDate ?? todayLocal;

    if (Math.abs(diffCalendarDays(todayLocal, localDate)) > 1) {
      return {
        invalidDateRange: true as const,
      };
    }

    const [currentDaily] = await tx
      .select()
      .from(dailyProgress)
      .where(
        and(
          eq(dailyProgress.userId, user.id),
          eq(dailyProgress.localDate, localDate)
        )
      )
      .limit(1);

    const nextDaily = {
      ...(currentDaily ?? createInitialDailyProgress(localDate, dailyMinutes)),
      isRestDay: input.isRestDay,
    };

    await tx
      .insert(dailyProgress)
      .values({
        userId: user.id,
        localDate: nextDaily.localDate,
        learnCount: nextDaily.learnCount,
        learnTarget: nextDaily.learnTarget,
        practiceCount: nextDaily.practiceCount,
        practiceTarget: nextDaily.practiceTarget,
        rememberSuccessCount: nextDaily.rememberSuccessCount,
        rememberAttemptCount: nextDaily.rememberAttemptCount,
        rememberTarget: nextDaily.rememberTarget,
        activeDurationMs: nextDaily.activeDurationMs,
        isRestDay: nextDaily.isRestDay,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [dailyProgress.userId, dailyProgress.localDate],
        set: {
          isRestDay: input.isRestDay,
          updatedAt: new Date(),
        },
      });

    const [currentStreak] = await tx
      .select()
      .from(streakStates)
      .where(eq(streakStates.userId, user.id))
      .limit(1);

    const baseStreak: StreakStateSnapshot = currentStreak
      ? {
          currentStreakDays: currentStreak.currentStreakDays,
          longestStreakDays: currentStreak.longestStreakDays,
          lastQualifyingDate: currentStreak.lastQualifyingDate,
          weeklyActiveDays: currentStreak.weeklyActiveDays,
          recoveryCreditsRemaining: currentStreak.recoveryCreditsRemaining,
          status: currentStreak.status,
        }
      : createDefaultStreakState();

    // INV-9: When clearing a rest day with no qualifying activity, do NOT
    // fabricate a streak — leave streakState unchanged.
    const hasQualifyingActivity =
      nextDaily.learnCount > 0 || nextDaily.practiceCount > 0;
    const shouldUpdateStreak = input.isRestDay || hasQualifyingActivity;
    const nextStreak = shouldUpdateStreak
      ? applyQualifyingDayToStreak(baseStreak, localDate, {
          isRestDay: input.isRestDay,
          weeklyActiveDays: baseStreak.weeklyActiveDays,
        })
      : baseStreak;

    if (shouldUpdateStreak) {
      await tx
        .insert(streakStates)
        .values({
          userId: user.id,
          ...nextStreak,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: streakStates.userId,
          set: {
            ...nextStreak,
            updatedAt: new Date(),
          },
        });
    }

    return {
      persisted: true,
      localDate,
      isRestDay: input.isRestDay,
      dailyProgress: nextDaily,
      streakState: nextStreak,
    };
  });

  if ('invalidDateRange' in result && result.invalidDateRange) {
    return NextResponse.json(
      { error: 'localDate must be within ±1 day of today in your timezone' },
      { status: 400 }
    );
  }

  return NextResponse.json(result);
}
