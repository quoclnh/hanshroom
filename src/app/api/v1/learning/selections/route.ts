import { NextResponse } from 'next/server';
import { z } from 'zod';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { getAuthenticatedUser } from '@/modules/auth/provider';
import { getDb, isDatabaseConfigured } from '@/db';
import {
  collections,
  sentenceItems,
  userLearningSelections,
  vocabularyItems,
} from '@/db/schema';
import {
  buildCollectionVisibilityFilter,
  buildSentenceVisibilityFilter,
  buildVocabVisibilityFilter,
} from '@/modules/content/queries';
import { getAppContentMode } from '@/modules/content/schemas';

const selectionStatusSchema = z.enum([
  'selected',
  'studying',
  'paused',
  'archived',
]);

const listSelectionsQuerySchema = z.object({
  status: selectionStatusSchema.optional(),
  itemType: z.enum(['vocabulary', 'sentence']).optional(),
});

const upsertSelectionSchema = z.object({
  itemType: z.enum(['vocabulary', 'sentence']),
  itemId: z.string().uuid(),
  sourceCollectionId: z.string().uuid().nullable().optional(),
  status: selectionStatusSchema.default('selected'),
});

const deleteSelectionSchema = z.object({
  itemType: z.enum(['vocabulary', 'sentence']),
  itemId: z.string().uuid(),
});

/**
 * Manages the authenticated learner's active learning selections.
 * Enforces fail-closed 401 and derives user_id strictly from session (INV-8).
 */
export async function GET(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const contentMode = getAppContentMode();

  const { searchParams } = new URL(request.url);
  const parsed = listSelectionsQuerySchema.safeParse({
    status: searchParams.get('status') ?? undefined,
    itemType: searchParams.get('itemType') ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      source: 'synthetic-preview',
      selections: [],
    });
  }

  const conditions = [eq(userLearningSelections.userId, user.id)];
  if (parsed.data.status) {
    conditions.push(eq(userLearningSelections.status, parsed.data.status));
  }
  if (parsed.data.itemType) {
    conditions.push(eq(userLearningSelections.itemType, parsed.data.itemType));
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(userLearningSelections)
    .where(and(...conditions))
    .orderBy(desc(userLearningSelections.updatedAt));

  const vocabIds = rows
    .filter((r) => r.itemType === 'vocabulary')
    .map((r) => r.itemId);
  const sentenceIds = rows
    .filter((r) => r.itemType === 'sentence')
    .map((r) => r.itemId);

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

  const visibleRows = rows.filter((r) =>
    r.itemType === 'vocabulary'
      ? visibleVocabIds.has(r.itemId)
      : visibleSentenceIds.has(r.itemId)
  );

  return NextResponse.json({
    source: 'database',
    selections: visibleRows,
  });
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const contentMode = getAppContentMode();

  const body = await request.json().catch(() => null);
  const parsed = upsertSelectionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const input = parsed.data;

  if (!isDatabaseConfigured()) {
    const now = new Date().toISOString();
    return NextResponse.json({
      source: 'synthetic-preview',
      persisted: false,
      selection: {
        userId: user.id,
        itemType: input.itemType,
        itemId: input.itemId,
        sourceCollectionId: input.sourceCollectionId ?? null,
        status: input.status,
        createdAt: now,
        updatedAt: now,
      },
    });
  }

  const db = getDb();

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

  if (input.sourceCollectionId != null) {
    const [collection] = await db
      .select({ id: collections.id })
      .from(collections)
      .where(
        and(
          eq(collections.id, input.sourceCollectionId),
          buildCollectionVisibilityFilter(contentMode)
        )
      )
      .limit(1);
    if (!collection) {
      return NextResponse.json(
        { error: 'Source collection not found' },
        { status: 404 }
      );
    }
  }

  const now = new Date();
  const updateSet: {
    status: typeof input.status;
    updatedAt: Date;
    sourceCollectionId?: string | null;
  } = {
    status: input.status,
    updatedAt: now,
  };
  if (input.sourceCollectionId !== undefined) {
    updateSet.sourceCollectionId = input.sourceCollectionId;
  }

  const [row] = await db
    .insert(userLearningSelections)
    .values({
      userId: user.id,
      itemType: input.itemType,
      itemId: input.itemId,
      sourceCollectionId: input.sourceCollectionId ?? null,
      status: input.status,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [
        userLearningSelections.userId,
        userLearningSelections.itemType,
        userLearningSelections.itemId,
      ],
      set: updateSet,
    })
    .returning();

  return NextResponse.json({
    source: 'database',
    persisted: true,
    selection: row,
  });
}

export async function DELETE(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  getAppContentMode();

  const { searchParams } = new URL(request.url);
  const queryItemType = searchParams.get('itemType');
  const queryItemId = searchParams.get('itemId');
  const rawInput =
    queryItemType !== null || queryItemId !== null
      ? { itemType: queryItemType, itemId: queryItemId }
      : await request.json().catch(() => null);

  const parsed = deleteSelectionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const input = parsed.data;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      source: 'synthetic-preview',
      deleted: false,
      itemType: input.itemType,
      itemId: input.itemId,
    });
  }

  const db = getDb();
  const deletedRows = await db
    .delete(userLearningSelections)
    .where(
      and(
        eq(userLearningSelections.userId, user.id),
        eq(userLearningSelections.itemType, input.itemType),
        eq(userLearningSelections.itemId, input.itemId)
      )
    )
    .returning({ id: userLearningSelections.id });

  return NextResponse.json({
    source: 'database',
    deleted: deletedRows.length > 0,
    itemType: input.itemType,
    itemId: input.itemId,
  });
}
