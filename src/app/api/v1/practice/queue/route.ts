import { NextResponse } from 'next/server';
import { z } from 'zod';
import { and, asc, eq, inArray, lte } from 'drizzle-orm';
import { getAuthenticatedUser } from '@/modules/auth/provider';
import { getDb, isDatabaseConfigured } from '@/db';
import {
  fsrsCardStates,
  sentenceItems,
  vocabularyItems,
} from '@/db/schema';
import {
  buildSentenceVisibilityFilter,
  buildVocabVisibilityFilter,
  getFilteredSyntheticCatalog,
} from '@/modules/content/queries';
import { getAppContentMode } from '@/modules/content/schemas';

const queueQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  itemType: z.enum(['vocabulary', 'sentence']).optional(),
});

/**
 * Returns the authenticated learner's due FSRS practice queue.
 * Enforces fail-closed 401 (INV-8) and published-only / content-mode guards (INV-1, INV-4).
 */
export async function GET(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = queueQuerySchema.safeParse({
    limit: searchParams.get('limit') ?? undefined,
    itemType: searchParams.get('itemType') ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const contentMode = getAppContentMode();
  const { limit, itemType } = parsed.data;

  if (!isDatabaseConfigured()) {
    const catalog = getFilteredSyntheticCatalog(contentMode);
    const vocabItems =
      itemType === 'sentence'
        ? []
        : catalog.vocabulary.map((v) => ({
            itemType: 'vocabulary' as const,
            itemId: v.id ?? '',
            dueAt: new Date().toISOString(),
            fsrsState: 'new' as const,
            traditional: v.traditional,
            pinyin: v.pinyin,
          }));
    const sentItems =
      itemType === 'vocabulary'
        ? []
        : catalog.sentences.map((s) => ({
            itemType: 'sentence' as const,
            itemId: s.id ?? '',
            dueAt: new Date().toISOString(),
            fsrsState: 'new' as const,
            traditional: s.traditional,
            pinyin: s.pinyin,
          }));

    const combined = [...vocabItems, ...sentItems];
    return NextResponse.json({
      source: 'synthetic-preview',
      contentMode,
      dueCount: combined.length,
      items: combined.slice(0, limit),
    });
  }

  const db = getDb();
  const now = new Date();
  const conditions = [
    eq(fsrsCardStates.userId, user.id),
    lte(fsrsCardStates.dueAt, now),
  ];
  if (itemType) {
    conditions.push(eq(fsrsCardStates.itemType, itemType));
  }

  const dueRows = await db
    .select()
    .from(fsrsCardStates)
    .where(and(...conditions))
    .orderBy(asc(fsrsCardStates.dueAt));

  const vocabIds = dueRows
    .filter((r) => r.itemType === 'vocabulary')
    .map((r) => r.itemId);
  const sentenceIds = dueRows
    .filter((r) => r.itemType === 'sentence')
    .map((r) => r.itemId);

  const visibleVocab =
    vocabIds.length > 0
      ? await db
          .select({
            id: vocabularyItems.id,
            traditional: vocabularyItems.traditional,
            pinyin: vocabularyItems.pinyin,
          })
          .from(vocabularyItems)
          .where(
            and(
              inArray(vocabularyItems.id, vocabIds),
              buildVocabVisibilityFilter(contentMode)
            )
          )
      : [];

  const visibleSentences =
    sentenceIds.length > 0
      ? await db
          .select({
            id: sentenceItems.id,
            traditional: sentenceItems.traditional,
            pinyin: sentenceItems.pinyin,
          })
          .from(sentenceItems)
          .where(
            and(
              inArray(sentenceItems.id, sentenceIds),
              buildSentenceVisibilityFilter(contentMode)
            )
          )
      : [];

  const vocabMap = new Map(visibleVocab.map((v) => [v.id, v]));
  const sentenceMap = new Map(visibleSentences.map((s) => [s.id, s]));

  const visibleQueue = dueRows
    .map((row) => {
      if (row.itemType === 'vocabulary') {
        const vocab = vocabMap.get(row.itemId);
        if (!vocab) return null;
        return {
          itemType: row.itemType,
          itemId: row.itemId,
          dueAt: row.dueAt.toISOString(),
          fsrsState: row.state,
          reps: row.reps,
          lapses: row.lapses,
          traditional: vocab.traditional,
          pinyin: vocab.pinyin,
        };
      }
      const sentence = sentenceMap.get(row.itemId);
      if (!sentence) return null;
      return {
        itemType: row.itemType,
        itemId: row.itemId,
        dueAt: row.dueAt.toISOString(),
        fsrsState: row.state,
        reps: row.reps,
        lapses: row.lapses,
        traditional: sentence.traditional,
        pinyin: sentence.pinyin,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return NextResponse.json({
    source: 'database',
    contentMode,
    dueCount: visibleQueue.length,
    items: visibleQueue.slice(0, limit),
  });
}
