import { and, desc, eq, inArray, lte } from 'drizzle-orm';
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
import { formatLocalDateInTimezone } from '@/modules/progress/engine';
import {
  INITIAL_LEARNING_DEFAULTS,
  getRingTargetsForMinutes,
} from '@/config/learning-defaults';

export interface LearnerDashboardSummary {
  isAuthenticated: boolean;
  dailyMinutes: number;
  dueCount: number;
  rings: {
    learnCurrent: number;
    learnTarget: number;
    practiceCurrent: number;
    practiceTarget: number;
    rememberCurrent: number;
    rememberTarget: number;
  };
  streak: {
    currentStreakDays: number;
    weeklyActiveDays: number;
    status: 'active' | 'rest_day' | 'recovering' | 'reset';
    isRestDayToday: boolean;
  };
  weeklyRhythm: boolean[];
  mastery: {
    totalItems: number;
    recognitionAvg: number;
    recallAvg: number;
    contextAvg: number;
    controlledProductionAvg: number;
    selfGradedRecallCount: number;
    selfGradedRecallSuccesses: number;
    byStage: {
      unseen: number;
      encountered: number;
      emerging: number;
      reliable: number;
      mastered: number;
    };
  };
}

function emptySummary(): LearnerDashboardSummary {
  const dailyMinutes = 15;
  const targets = getRingTargetsForMinutes(dailyMinutes);
  return {
    isAuthenticated: false,
    dailyMinutes,
    dueCount: 0,
    rings: {
      learnCurrent: 0,
      learnTarget: targets.learn,
      practiceCurrent: 0,
      practiceTarget: targets.practice,
      rememberCurrent: 0,
      rememberTarget: targets.remember,
    },
    streak: {
      currentStreakDays: 0,
      weeklyActiveDays: 0,
      status: 'active',
      isRestDayToday: false,
    },
    weeklyRhythm: [false, false, false, false, false, false, false],
    mastery: {
      totalItems: 0,
      recognitionAvg: 0,
      recallAvg: 0,
      contextAvg: 0,
      controlledProductionAvg: 0,
      selfGradedRecallCount: 0,
      selfGradedRecallSuccesses: 0,
      byStage: {
        unseen: 0,
        encountered: 0,
        emerging: 0,
        reliable: 0,
        mastered: 0,
      },
    },
  };
}

/**
 * Loads the authenticated learner's live dashboard/progress summary from Postgres.
 * Returns honest zeros when unauthenticated or before first review — never fabricated data.
 */
export async function loadLearnerDashboardSummary(): Promise<LearnerDashboardSummary> {
  if (!isDatabaseConfigured()) {
    return emptySummary();
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return emptySummary();
  }

  const contentMode = getAppContentMode();
  const db = getDb();
  const now = new Date();

  const [prefs] = await db
    .select({
      timezone: userPreferences.timezone,
      dailyTimeMinutes: userPreferences.dailyTimeMinutes,
    })
    .from(userPreferences)
    .where(eq(userPreferences.userId, user.id))
    .limit(1);

  const timeZone =
    prefs?.timezone ?? INITIAL_LEARNING_DEFAULTS.defaultTimezone;
  const dailyMinutes = prefs?.dailyTimeMinutes ?? 15;
  const targets = getRingTargetsForMinutes(dailyMinutes);
  const localDate = formatLocalDateInTimezone(now, timeZone);

  const [recentProgressRows, streakRow, dueRows, rawMasteryRows] =
    await Promise.all([
      db
        .select({
          localDate: dailyProgress.localDate,
          learnCount: dailyProgress.learnCount,
          learnTarget: dailyProgress.learnTarget,
          practiceCount: dailyProgress.practiceCount,
          practiceTarget: dailyProgress.practiceTarget,
          rememberSuccessCount: dailyProgress.rememberSuccessCount,
          rememberTarget: dailyProgress.rememberTarget,
          isRestDay: dailyProgress.isRestDay,
        })
        .from(dailyProgress)
        .where(eq(dailyProgress.userId, user.id))
        .orderBy(desc(dailyProgress.localDate))
        .limit(7),
      db
        .select({
          currentStreakDays: streakStates.currentStreakDays,
          weeklyActiveDays: streakStates.weeklyActiveDays,
          status: streakStates.status,
        })
        .from(streakStates)
        .where(eq(streakStates.userId, user.id))
        .limit(1),
      db
        .select({
          itemType: fsrsCardStates.itemType,
          itemId: fsrsCardStates.itemId,
        })
        .from(fsrsCardStates)
        .where(
          and(eq(fsrsCardStates.userId, user.id), lte(fsrsCardStates.dueAt, now))
        ),
      db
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
        .where(eq(masteryStates.userId, user.id)),
    ]);

  // Enforce INV-1 / INV-4 visibility on referenced content items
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

  const [visibleVocabRows, visibleSentenceRows] = await Promise.all([
    vocabIds.length > 0
      ? db
          .select({ id: vocabularyItems.id })
          .from(vocabularyItems)
          .where(
            and(
              inArray(vocabularyItems.id, vocabIds),
              buildVocabVisibilityFilter(contentMode)
            )
          )
      : Promise.resolve([]),
    sentenceIds.length > 0
      ? db
          .select({ id: sentenceItems.id })
          .from(sentenceItems)
          .where(
            and(
              inArray(sentenceItems.id, sentenceIds),
              buildSentenceVisibilityFilter(contentMode)
            )
          )
      : Promise.resolve([]),
  ]);

  const visibleVocabIds = new Set(visibleVocabRows.map((r) => r.id));
  const visibleSentenceIds = new Set(visibleSentenceRows.map((r) => r.id));

  const isVisible = (row: {
    itemType: 'vocabulary' | 'sentence';
    itemId: string;
  }) =>
    row.itemType === 'vocabulary'
      ? visibleVocabIds.has(row.itemId)
      : visibleSentenceIds.has(row.itemId);

  const dueCount = dueRows.filter(isVisible).length;
  const masteryRows = rawMasteryRows.filter(isVisible);

  const todayRow = recentProgressRows.find((r) => r.localDate === localDate);
  const progressByDate = new Map(
    recentProgressRows.map((r) => [
      r.localDate,
      r.learnCount > 0 || r.practiceCount > 0 || r.rememberSuccessCount > 0,
    ])
  );

  // Build 7-day rhythm oldest -> today
  const weeklyRhythm: boolean[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now.getTime() - offset * 86_400_000);
    const key = formatLocalDateInTimezone(d, timeZone);
    weeklyRhythm.push(Boolean(progressByDate.get(key)));
  }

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

  return {
    isAuthenticated: true,
    dailyMinutes,
    dueCount,
    rings: {
      learnCurrent: todayRow?.learnCount ?? 0,
      learnTarget: todayRow?.learnTarget ?? targets.learn,
      practiceCurrent: todayRow?.practiceCount ?? 0,
      practiceTarget: todayRow?.practiceTarget ?? targets.practice,
      rememberCurrent: todayRow?.rememberSuccessCount ?? 0,
      rememberTarget: todayRow?.rememberTarget ?? targets.remember,
    },
    streak: {
      currentStreakDays: streakRow[0]?.currentStreakDays ?? 0,
      weeklyActiveDays: streakRow[0]?.weeklyActiveDays ?? 0,
      status: streakRow[0]?.status ?? 'active',
      isRestDayToday: todayRow?.isRestDay ?? false,
    },
    weeklyRhythm,
    mastery: {
      totalItems,
      recognitionAvg: avg(recognitionSum),
      recallAvg: avg(recallSum),
      contextAvg: avg(contextSum),
      controlledProductionAvg: avg(controlledProdSum),
      selfGradedRecallCount,
      selfGradedRecallSuccesses,
      byStage,
    },
  };
}
