import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { getAuthenticatedUser } from '@/modules/auth/provider';
import { getDb, isDatabaseConfigured } from '@/db';
import { userProfiles } from '@/db/schema';

const profilePatchSchema = z.object({
  displayName: z.string().trim().min(1).max(80).optional(),
  uiLocale: z.enum(['en', 'vi']).optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),
  onboardingCompleted: z.boolean().optional(),
});

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      id: user.id,
      displayName: user.email?.split('@')[0] ?? 'Learner',
      uiLocale: 'en',
      theme: 'light',
      onboardingCompleted: false,
    });
  }

  const db = getDb();
  const [profile] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.id, user.id))
    .limit(1);

  if (!profile) {
    return NextResponse.json({
      id: user.id,
      displayName: user.email?.split('@')[0] ?? 'Learner',
      uiLocale: 'en',
      theme: 'light',
      onboardingCompleted: false,
    });
  }
  return NextResponse.json(profile);
}

export async function PATCH(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const parsed = profilePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.issues },
      { status: 400 }
    );
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      id: user.id,
      ...parsed.data,
      persisted: false,
    });
  }

  const db = getDb();
  const [updated] = await db
    .insert(userProfiles)
    .values({
      id: user.id,
      displayName: parsed.data.displayName ?? 'Learner',
      uiLocale: parsed.data.uiLocale ?? 'en',
      theme: parsed.data.theme ?? 'light',
      onboardingCompleted: parsed.data.onboardingCompleted ?? false,
    })
    .onConflictDoUpdate({
      target: userProfiles.id,
      set: {
        ...parsed.data,
        updatedAt: new Date(),
      },
    })
    .returning();

  return NextResponse.json(updated);
}
