import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { getAuthenticatedUser } from '@/modules/auth/provider';
import { getDb, isDatabaseConfigured } from '@/db';
import { userPreferences } from '@/db/schema';
import { INITIAL_LEARNING_DEFAULTS } from '@/config/learning-defaults';

const preferencesPatchSchema = z.object({
  dailyTimeMinutes: z
    .number()
    .int()
    .refine(
      (n) =>
        (INITIAL_LEARNING_DEFAULTS.supportedDailyMinutes as readonly number[]).includes(
          n
        ),
      'Unsupported dailyTimeMinutes value'
    )
    .optional(),
  learningFocus: z
    .enum(['balanced', 'vocabulary', 'reading_sentence', 'listening'])
    .optional(),
  showPinyinDefault: z.boolean().optional(),
  showSecondaryLocale: z.boolean().optional(),
  timezone: z.string().trim().min(1).max(64).optional(),
  fsrsTargetRetention: z
    .string()
    .regex(/^0\.(7[0-9]|8[0-9]|9[0-9])$/)
    .optional(),
});

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      userId: user.id,
      dailyTimeMinutes: 15,
      learningFocus: 'balanced',
      showPinyinDefault: true,
      showSecondaryLocale: false,
      timezone: INITIAL_LEARNING_DEFAULTS.defaultTimezone,
      fsrsTargetRetention: INITIAL_LEARNING_DEFAULTS.fsrsTargetRetention.toFixed(2),
    });
  }

  const db = getDb();
  const [prefs] = await db
    .select()
    .from(userPreferences)
    .where(eq(userPreferences.userId, user.id))
    .limit(1);

  return NextResponse.json(
    prefs ?? {
      userId: user.id,
      dailyTimeMinutes: 15,
      learningFocus: 'balanced',
      showPinyinDefault: true,
      showSecondaryLocale: false,
      timezone: INITIAL_LEARNING_DEFAULTS.defaultTimezone,
      fsrsTargetRetention: INITIAL_LEARNING_DEFAULTS.fsrsTargetRetention.toFixed(2),
    }
  );
}

export async function PATCH(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const parsed = preferencesPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.issues },
      { status: 400 }
    );
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      userId: user.id,
      ...parsed.data,
      persisted: false,
    });
  }

  const db = getDb();
  const [updated] = await db
    .insert(userPreferences)
    .values({
      userId: user.id,
      ...parsed.data,
    })
    .onConflictDoUpdate({
      target: userPreferences.userId,
      set: {
        ...parsed.data,
        updatedAt: new Date(),
      },
    })
    .returning();

  return NextResponse.json(updated);
}
