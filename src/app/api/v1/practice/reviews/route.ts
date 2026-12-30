import { NextResponse } from 'next/server';
import { z } from 'zod';
import { and, eq, gt, gte, lte, or } from 'drizzle-orm';
import { getAuthenticatedUser } from '@/modules/auth/provider';
import { getDb, isDatabaseConfigured } from '@/db';
import {
  dailyProgress,
  fsrsCardStates,
  masteryStates,
  reviewLogs,
  sentenceItems,
  streakStates,
  studySessions,
  userPreferences,
  vocabularyItems,
} from '@/db/schema';
import {
  buildSentenceVisibilityFilter,
  buildVocabVisibilityFilter,
} from '@/modules/content/queries';
import { getAppContentMode } from '@/modules/content/schemas';
import { scheduleNextFsrsState } from '@/modules/fsrs/engine';
import {
  createInitialMasteryState,
  projectMasteryState,
} from '@/modules/mastery/projector';
import {
  applyEventToDailyProgress,
  applyQualifyingDayToStreak,
  createInitialDailyProgress,
  formatLocalDateInTimezone,
  type StreakStateSnapshot,
} from '@/modules/progress/engine';
import { INITIAL_LEARNING_DEFAULTS } from '@/config/learning-defaults';

function subtractDays(dateStr: string, days: number): string {
  const ms = Date.parse(`${dateStr}T00:00:00Z`) - days * 24 * 60 * 60 * 1000;
  return new Date(ms).toISOString().slice(0, 10);
}

const reviewEventSchema = z.object({
  eventId: z.string().uuid(),
  itemType: z.enum(['vocabulary', 'sentence']),
  itemId: z.string().uuid(),
  sessionId: z.string().uuid().optional().nullable(),
  exerciseType: z.enum([
    'study_view',
    'recognition',
    'recall',
    'context',
    'controlled_cloze',
    'controlled_reorder',
    'self_graded_recall',
  ]),
  isCorrect: z.boolean().nullable(),
  fsrsRating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).nullable().optional(),
  responseMs: z.number().int().min(0).max(600_000).default(0),
  clientCreatedAt: z.string().datetime().optional(),
  metadata: z.record(z.unknown()).optional(),
});

/**
 * E04-REQ-01 / INV-6 / INV-7 / INV-8 / INV-9:
 * Idempotent append-only review ingestion projecting FsrsCardState,
 * MasteryState (4D, controlled_only), and DailyProgress SEPARATELY inside one transaction.
 */
export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const contentMode = getAppContentMode();

  const body = await request.json().catch(() => null);
  const parsed = reviewEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const occurredAt = input.clientCreatedAt
    ? new Date(input.clientCreatedAt)
    : new Date();

  if (!isDatabaseConfigured()) {
    const nextFsrs =
      input.fsrsRating != null
        ? scheduleNextFsrsState(null, input.fsrsRating, occurredAt)
        : null;
    const nextMastery = projectMasteryState(null, {
      exerciseType: input.exerciseType,
      isCorrect: input.isCorrect,
      occurredAt,
      confirmedRepCount: nextFsrs?.reps ?? 0,
    });
    return NextResponse.json({
      eventId: input.eventId,
      deduplicated: false,
      persisted: false,
      fsrsState: nextFsrs,
      masteryState: nextMastery,
    });
  }

  const db = getDb();

  // Verify sessionId (if provided) exists and belongs to the authenticated user (INV-8)
  if (input.sessionId != null) {
    const [session] = await db
      .select({ id: studySessions.id })
      .from(studySessions)
      .where(
        and(
          eq(studySessions.id, input.sessionId),
          eq(studySessions.userId, user.id)
        )
      )
      .limit(1);
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }
  }

  // Verify target item exists and is deliverable under current content mode (INV-1, INV-4)
  if (input.itemType === 'vocabulary') {
    const [target] = await db
      .select({ id: vocabularyItems.id })
      .from(vocabularyItems)
      .where(
        and(
          eq(vocabularyItems.id, input.itemId),
          buildVocabVisibilityFilter(contentMode)
        )
      )
      .limit(1);
    if (!target) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }
  } else {
    const [target] = await db
      .select({ id: sentenceItems.id })
      .from(sentenceItems)
      .where(
        and(
          eq(sentenceItems.id, input.itemId),
          buildSentenceVisibilityFilter(contentMode)
        )
      )
      .limit(1);
    if (!target) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }
  }

  const result = await db.transaction(async (tx) => {
    // 1. Atomic idempotent append-only review log insert (ADR-004)
    const [inserted] = await tx
      .insert(reviewLogs)
      .values({
        id: input.eventId,
        userId: user.id,
        itemType: input.itemType,
        itemId: input.itemId,
        sessionId: input.sessionId ?? null,
        exerciseType: input.exerciseType,
        isCorrect: input.isCorrect,
        fsrsRating: input.fsrsRating ?? null,
        responseMs: input.responseMs,
        clientCreatedAt: occurredAt,
        metadataJson: input.metadata ?? null,
      })
      .onConflictDoNothing({ target: reviewLogs.id })
      .returning({ id: reviewLogs.id });

    if (!inserted) {
      const [ownExisting] = await tx
        .select({ id: reviewLogs.id })
        .from(reviewLogs)
        .where(
          and(eq(reviewLogs.id, input.eventId), eq(reviewLogs.userId, user.id))
        )
        .limit(1);

      if (!ownExisting) {
        return { conflict: true as const };
      }
      return { deduplicated: true as const, eventId: input.eventId };
    }

    // 3. Load user preferences (retention + timezone + daily goal)
    const [prefs] = await tx
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, user.id))
      .limit(1);
    const retention = prefs
      ? Number(prefs.fsrsTargetRetention)
      : INITIAL_LEARNING_DEFAULTS.fsrsTargetRetention;
    const timeZone = prefs?.timezone ?? INITIAL_LEARNING_DEFAULTS.defaultTimezone;
    const dailyMinutes = prefs?.dailyTimeMinutes ?? 15;

    // 4. Project FsrsCardState independently (INV-6)
    const [currentFsrs] = await tx
      .select()
      .from(fsrsCardStates)
      .where(
        and(
          eq(fsrsCardStates.userId, user.id),
          eq(fsrsCardStates.itemType, input.itemType),
          eq(fsrsCardStates.itemId, input.itemId)
        )
      )
      .limit(1);

    let nextFsrs = null;
    if (input.fsrsRating != null) {
      nextFsrs = scheduleNextFsrsState(
        currentFsrs ?? null,
        input.fsrsRating,
        occurredAt,
        retention
      );

      await tx
        .insert(fsrsCardStates)
        .values({
          userId: user.id,
          itemType: input.itemType,
          itemId: input.itemId,
          ...nextFsrs,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [
            fsrsCardStates.userId,
            fsrsCardStates.itemType,
            fsrsCardStates.itemId,
          ],
          set: { ...nextFsrs, updatedAt: new Date() },
        });
    }

    // 5. Project MasteryState independently (INV-6, INV-7)
    const [currentMastery] = await tx
      .select()
      .from(masteryStates)
      .where(
        and(
          eq(masteryStates.userId, user.id),
          eq(masteryStates.itemType, input.itemType),
          eq(masteryStates.itemId, input.itemId)
        )
      )
      .limit(1);

    const confirmedRepCount = nextFsrs?.reps ?? currentFsrs?.reps ?? 0;

    const nextMastery = projectMasteryState(
      currentMastery
        ? {
            ...currentMastery,
            productionScopeNote: 'controlled_only',
          }
        : createInitialMasteryState(),
      {
        exerciseType: input.exerciseType,
        isCorrect: input.isCorrect,
        occurredAt,
        confirmedRepCount,
      }
    );

    await tx
      .insert(masteryStates)
      .values({
        userId: user.id,
        itemType: input.itemType,
        itemId: input.itemId,
        ...nextMastery,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [
          masteryStates.userId,
          masteryStates.itemType,
          masteryStates.itemId,
        ],
        set: { ...nextMastery, updatedAt: new Date() },
      });

    // 6. Update DailyProgress / Learning Rings (INV-9)
    const localDate = formatLocalDateInTimezone(occurredAt, timeZone);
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

    const nextDaily = applyEventToDailyProgress(
      currentDaily ?? createInitialDailyProgress(localDate, dailyMinutes),
      {
        exerciseType: input.exerciseType,
        isCorrect: input.isCorrect,
        responseMs: input.responseMs,
      }
    );

    await tx
      .insert(dailyProgress)
      .values({
        userId: user.id,
        ...nextDaily,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [dailyProgress.userId, dailyProgress.localDate],
        set: { ...nextDaily, updatedAt: new Date() },
      });

    // 7. Update Flexible Streak state inside the same transaction (INV-10, arch-spine §3)
    const windowStart = subtractDays(localDate, 6);
    const activeDayRows = await tx
      .select({ localDate: dailyProgress.localDate })
      .from(dailyProgress)
      .where(
        and(
          eq(dailyProgress.userId, user.id),
          gte(dailyProgress.localDate, windowStart),
          lte(dailyProgress.localDate, localDate),
          or(gt(dailyProgress.learnCount, 0), gt(dailyProgress.practiceCount, 0))
        )
      );
    const weeklyActiveDays = activeDayRows.length;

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
      : {
          currentStreakDays: 0,
          longestStreakDays: 0,
          lastQualifyingDate: null,
          weeklyActiveDays: 0,
          recoveryCreditsRemaining: 1,
          status: 'active',
        };

    const nextStreak = applyQualifyingDayToStreak(baseStreak, localDate, {
      isRestDay: false,
      weeklyActiveDays,
    });

    await tx
      .insert(streakStates)
      .values({
        userId: user.id,
        ...nextStreak,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: streakStates.userId,
        set: { ...nextStreak, updatedAt: new Date() },
      });

    return {
      deduplicated: false as const,
      eventId: input.eventId,
      fsrsState: nextFsrs,
      masteryState: nextMastery,
      dailyProgress: nextDaily,
      streakState: nextStreak,
    };
  });

  if ('conflict' in result && result.conflict) {
    return NextResponse.json({ error: 'Event ID conflict' }, { status: 409 });
  }

  return NextResponse.json(result);
}
