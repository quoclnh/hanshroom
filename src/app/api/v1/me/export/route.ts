import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getAuthenticatedUser } from '@/modules/auth/provider';
import { getDb, isDatabaseConfigured } from '@/db';
import {
  dailyProgress,
  fsrsCardStates,
  masteryStates,
  reviewLogs,
  streakStates,
  userLearningSelections,
  userPreferences,
} from '@/db/schema';

/**
 * OQ-12 / E01-REQ-07: User-scoped JSON data export for personal-first safety.
 */
export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const exportedAt = new Date().toISOString();
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        schemaVersion: 1,
        exportedAt,
        userId: user.id,
        preferences: null,
        selections: [],
        reviewLogs: [],
        fsrsCardStates: [],
        masteryStates: [],
        dailyProgress: [],
        streakState: null,
      },
      {
        headers: {
          'Content-Disposition': 'attachment; filename="hanshroom-export.json"',
        },
      }
    );
  }

  const db = getDb();
  const [
    preferences,
    selections,
    logs,
    fsrs,
    mastery,
    progress,
    streak,
  ] = await Promise.all([
    db.select().from(userPreferences).where(eq(userPreferences.userId, user.id)),
    db
      .select()
      .from(userLearningSelections)
      .where(eq(userLearningSelections.userId, user.id)),
    db.select().from(reviewLogs).where(eq(reviewLogs.userId, user.id)),
    db.select().from(fsrsCardStates).where(eq(fsrsCardStates.userId, user.id)),
    db.select().from(masteryStates).where(eq(masteryStates.userId, user.id)),
    db.select().from(dailyProgress).where(eq(dailyProgress.userId, user.id)),
    db.select().from(streakStates).where(eq(streakStates.userId, user.id)),
  ]);

  return NextResponse.json(
    {
      schemaVersion: 1,
      exportedAt,
      userId: user.id,
      preferences: preferences[0] ?? null,
      selections,
      reviewLogs: logs,
      fsrsCardStates: fsrs,
      masteryStates: mastery,
      dailyProgress: progress,
      streakState: streak[0] ?? null,
    },
    {
      headers: {
        'Content-Disposition': 'attachment; filename="hanshroom-export.json"',
      },
    }
  );
}
