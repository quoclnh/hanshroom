import { NextResponse } from 'next/server';
import { and, eq, inArray, lte } from 'drizzle-orm';
import { getAuthenticatedUser } from '@/modules/auth/provider';
import { getDb, isDatabaseConfigured } from '@/db';
import {
  dailyProgress,
  fsrsCardStates,
  masteryStates,
  sentenceItems,
  streakStates,
  userPreferences,
  vocabularyItems,
} from '@/db/schema';
import {
  buildSentenceVisibilityFilter,
  buildVocabVisibilityFilter,
} from '@/modules/content/queries';
import { getAppContentMode } from '@/modules/content/schemas';
import {
  createInitialDailyProgress,
  formatLocalDateInTimezone,
} from '@/modules/progress/engine';
import { INITIAL_LEARNING_DEFAULTS } from '@/config/learning-defaults';

/**
 * Today dashboard summary endpoint.
 * Enforces fail-closed 401 (INV-8), published-only / content-mode guards (INV-1, INV-4),
 * keeps FSRS dueCount separate from 4-dimension masterySummary (INV-6, INV-7),
 * and always includes `productionScopeNote: 'controlled_only'`.
 */
export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const contentMode = getAppContentMode();
  const now = new Date();

  if (!isDatabaseConfigured()) {
    const localDate = formatLocalDateInTimezone(
      now,
      INITIAL_LEARNING_DEFAULTS.defaultTimezone
    );
    return NextResponse.json({
      source: 'synthetic-preview',
      dailyProgress: createInitialDailyProgress(localDate, 15),
      streak: {
        currentStreakDays: 0,
        longestStreakDays: 0,
        lastQualifyingDate: null,
        weeklyActiveDays: 0,
        recoveryCreditsRemaining: 1,
        status: 'active' as const,
      },
      dueCount: 0,
      masterySummary: {
        totalItems: 0,
        dimensions: {
          recognitionAvg: 0,
          recallAvg: 0,
          contextAvg: 0,
          controlledProductionAvg: 0,
        },
        selfGradedRecallCount: 0,
        selfGradedRecallSuccesses: 0,
        byStage: {
          unseen: 0,
          encountered: 0,
          emerging: 0,
          reliable: 0,
          mastered: 0,
        },
        productionScopeNote: 'controlled_only' as const,
      },
    });
  }

  const db = getDb();
  const [prefs] = await db
    .select()
    .from(userPreferences)
    .where(eq(userPreferences.userId, user.id))
    .limit(1);

  const timeZone =
    prefs?.timezone ?? INITIAL_LEARNING_DEFAULTS.defaultTimezone;
  const dailyMinutes = prefs?.dailyTimeMinutes ?? 15;
  const localDate = formatLocalDateInTimezone(now, timeZone);

  const [todayRow] = await db
    .select()
    .from(dailyProgress)
    .where(
      and(
        eq(dailyProgress.userId, user.id),
        eq(dailyProgress.localDate, localDate)
      )
    )
    .limit(1);

  const [streakRow] = await db
    .select()
    .from(streakStates)
    .where(eq(streakStates.userId, user.id))
    .limit(1);

  const dueRows = await db
    .select({
      itemType: fsrsCardStates.itemType,
      itemId: fsrsCardStates.itemId,
    })
    .from(fsrsCardStates)
    .where(
      and(eq(fsrsCardStates.userId, user.id), lte(fsrsCardStates.dueAt, now))
    );

  const rawMasteryRows = await db
    .select({
      itemType: masteryStates.itemType,
      itemId: masteryStates.itemId,
      recognitionScore: masteryStates.recognitionScore,
      recallScore: masteryStates.recallScore,
      contextScore: masteryStates.contextScore,
      controlledProductionScore: masteryStates.controlledProductionScore,
      selfGradedRecallCount: masteryStates.selfGradedRecallCount,
      selfGradedRecallSuccesses: masteryStates.selfGradedRecallSuccesses,
      overallStage: masteryStates.overallStage,
    })
    .from(masteryStates)
    .where(eq(masteryStates.userId, user.id));

  const vocabIdSet = new Set<string>();
  const sentenceIdSet = new Set<string>();
  for (const row of dueRows) {
    if (row.itemType === 'vocabulary') vocabIdSet.add(row.itemId);
    else sentenceIdSet.add(row.itemId);
  }
  for (const row of rawMasteryRows) {
    if (row.itemType === 'vocabulary') vocabIdSet.add(row.itemId);
    else sentenceIdSet.add(row.itemId);
  }

  const vocabIds = Array.from(vocabIdSet);
  const sentenceIds = Array.from(sentenceIdSet);

  const visibleVocabRows =
    vocabIds.length > 0
      ? await db
          .select({ id: vocabularyItems.id })
          .from(vocabularyItems)
          .where(
            and(
              inArray(vocabularyItems.id, vocabIds),
              buildVocabVisibilityFilter(contentMode)
            )
          )
      : [];

  const visibleSentenceRows =
    sentenceIds.length > 0
      ? await db
          .select({ id: sentenceItems.id })
          .from(sentenceItems)
          .where(
            and(
              inArray(sentenceItems.id, sentenceIds),
              buildSentenceVisibilityFilter(contentMode)
            )
          )
      : [];

  const visibleVocabIds = new Set(visibleVocabRows.map((r) => r.id));
  const visibleSentenceIds = new Set(visibleSentenceRows.map((r) => r.id));

  const isVisible = (row: { itemType: 'vocabulary' | 'sentence'; itemId: string }) =>
    row.itemType === 'vocabulary'
      ? visibleVocabIds.has(row.itemId)
      : visibleSentenceIds.has(row.itemId);

  const dueCount = dueRows.filter(isVisible).length;
  const masteryRows = rawMasteryRows.filter(isVisible);

  const totalItems = masteryRows.length;
  const avg = (sum: number) =>
    totalItems > 0 ? Math.round(sum / totalItems) : 0;

  let recognitionSum = 0;
  let recallSum = 0;
  let contextSum = 0;
  let controlledProdSum = 0;
  let selfGradedRecallCount = 0;
  let selfGradedRecallSuccesses = 0;
  const byStage = {
    unseen: 0,
    encountered: 0,
    emerging: 0,
    reliable: 0,
    mastered: 0,
  };

  for (const row of masteryRows) {
    recognitionSum += row.recognitionScore;
    recallSum += row.recallScore;
    contextSum += row.contextScore;
    controlledProdSum += row.controlledProductionScore;
    selfGradedRecallCount += row.selfGradedRecallCount;
    selfGradedRecallSuccesses += row.selfGradedRecallSuccesses;
    byStage[row.overallStage] += 1;
  }

  return NextResponse.json({
    source: 'database',
    dailyProgress:
      todayRow ?? createInitialDailyProgress(localDate, dailyMinutes),
    streak: streakRow ?? {
      currentStreakDays: 0,
      longestStreakDays: 0,
      lastQualifyingDate: null,
      weeklyActiveDays: 0,
      recoveryCreditsRemaining: 1,
      status: 'active' as const,
    },
    dueCount,
    masterySummary: {
      totalItems,
      dimensions: {
        recognitionAvg: avg(recognitionSum),
        recallAvg: avg(recallSum),
        contextAvg: avg(contextSum),
        controlledProductionAvg: avg(controlledProdSum),
      },
      selfGradedRecallCount,
      selfGradedRecallSuccesses,
      byStage,
      productionScopeNote: 'controlled_only' as const,
    },
  });
}
