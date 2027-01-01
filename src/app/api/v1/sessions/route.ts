import { NextResponse } from 'next/server';
import { z } from 'zod';
import { and, eq } from 'drizzle-orm';
import { getAuthenticatedUser } from '@/modules/auth/provider';
import { getDb, isDatabaseConfigured } from '@/db';
import { studySessions } from '@/db/schema';

const MAX_ACTIVE_DURATION_MS = 14_400_000;

const startSessionSchema = z.object({
  mode: z.enum(['study', 'review', 'practice']),
  targetMinutes: z.number().int().min(1).max(240).default(15),
});

const updateSessionSchema = z.object({
  sessionId: z.string().uuid(),
  activeDurationMs: z
    .number()
    .int()
    .transform((v) => Math.min(Math.max(v, 0), MAX_ACTIVE_DURATION_MS)),
  endedAt: z.string().datetime().optional(),
});

/**
 * Starts a learner-scoped study_sessions row (INV-8).
 */
export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = startSessionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const startedAt = new Date();

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        persisted: false,
        session: {
          id: crypto.randomUUID(),
          userId: user.id,
          mode: input.mode,
          targetMinutes: input.targetMinutes,
          activeDurationMs: 0,
          startedAt: startedAt.toISOString(),
          endedAt: null,
        },
      },
      { status: 201 }
    );
  }

  const db = getDb();
  const [created] = await db
    .insert(studySessions)
    .values({
      userId: user.id,
      mode: input.mode,
      targetMinutes: input.targetMinutes,
      activeDurationMs: 0,
      startedAt,
    })
    .returning();

  return NextResponse.json({ persisted: true, session: created }, { status: 201 });
}

/**
 * Updates activeDurationMs (clamped 0..14_400_000) and endedAt for a session
 * strictly owned by the authenticated user (INV-8). Returns 404 if missing or unowned.
 */
export async function PATCH(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateSessionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const endedAt = input.endedAt ? new Date(input.endedAt) : new Date();

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      persisted: false,
      session: {
        id: input.sessionId,
        userId: user.id,
        activeDurationMs: input.activeDurationMs,
        endedAt: endedAt.toISOString(),
      },
    });
  }

  const db = getDb();
  const [updated] = await db
    .update(studySessions)
    .set({
      activeDurationMs: input.activeDurationMs,
      endedAt,
    })
    .where(
      and(
        eq(studySessions.id, input.sessionId),
        eq(studySessions.userId, user.id)
      )
    )
    .returning();

  if (!updated) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  return NextResponse.json({ persisted: true, session: updated });
}
