import { NextResponse } from 'next/server';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { getAuthenticatedUser } from '@/modules/auth/provider';
import { getDb, isDatabaseConfigured } from '@/db';
import {
  collectionItems,
  collections,
  sentenceItems,
  sentenceTranslations,
  vocabularyGlosses,
  vocabularyItems,
} from '@/db/schema';
import {
  buildCollectionVisibilityFilter,
  buildGlossVisibilityFilter,
  buildSentenceTranslationVisibilityFilter,
  buildSentenceVisibilityFilter,
  buildVocabVisibilityFilter,
  getFilteredSyntheticCatalog,
} from '@/modules/content/queries';
import { getAppContentMode } from '@/modules/content/schemas';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Read-only single published collection endpoint enforcing INV-1 & INV-4.
 * Supports lookup by UUID or slug. Returns 404 for missing, draft, or
 * public-mode-excluded collections.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const trimmedId = id.trim();
  if (!trimmedId) {
    return NextResponse.json({ error: 'Collection not found' }, { status: 404 });
  }

  const contentMode = getAppContentMode();
  if (contentMode === 'private') {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  if (!isDatabaseConfigured()) {
    const catalog = getFilteredSyntheticCatalog(contentMode);
    const collection = catalog.collections.find((c) => c.slug === trimmedId);
    if (!collection) {
      return NextResponse.json(
        { error: 'Collection not found' },
        { status: 404 }
      );
    }

    const vocabulary =
      collection.slug === 'starter-greetings-original'
        ? catalog.vocabulary.filter((v) => v.textbookRef === 'ORIGINAL-S01')
        : collection.slug === 'starter-cafe-original'
          ? catalog.vocabulary.filter((v) => v.textbookRef === 'ORIGINAL-S02')
          : catalog.vocabulary;

    const sentences =
      collection.slug === 'starter-greetings-original'
        ? catalog.sentences.filter((s) => s.topic === 'greetings')
        : collection.slug === 'starter-cafe-original'
          ? catalog.sentences.filter((s) => s.topic === 'cafe')
          : catalog.sentences;

    return NextResponse.json({
      contentMode,
      source: 'synthetic-preview',
      collection,
      vocabulary,
      sentences,
    });
  }

  const db = getDb();
  const lookupCondition = UUID_REGEX.test(trimmedId)
    ? eq(collections.id, trimmedId)
    : eq(collections.slug, trimmedId);

  const [collection] = await db
    .select()
    .from(collections)
    .where(and(lookupCondition, buildCollectionVisibilityFilter(contentMode)))
    .limit(1);

  if (!collection) {
    return NextResponse.json({ error: 'Collection not found' }, { status: 404 });
  }

  const membership = await db
    .select({
      itemType: collectionItems.itemType,
      itemId: collectionItems.itemId,
      sortOrder: collectionItems.sortOrder,
    })
    .from(collectionItems)
    .where(eq(collectionItems.collectionId, collection.id))
    .orderBy(asc(collectionItems.sortOrder));

  const vocabOrder = new Map<string, number>();
  const sentenceOrder = new Map<string, number>();
  const vocabIds: string[] = [];
  const sentenceIds: string[] = [];

  for (const row of membership) {
    if (row.itemType === 'vocabulary') {
      vocabIds.push(row.itemId);
      vocabOrder.set(row.itemId, row.sortOrder);
    } else if (row.itemType === 'sentence') {
      sentenceIds.push(row.itemId);
      sentenceOrder.set(row.itemId, row.sortOrder);
    }
  }

  let vocabulary: Array<
    typeof vocabularyItems.$inferSelect & {
      glosses: Array<typeof vocabularyGlosses.$inferSelect>;
    }
  > = [];

  if (vocabIds.length > 0) {
    const vocabRows = await db
      .select()
      .from(vocabularyItems)
      .where(
        and(
          inArray(vocabularyItems.id, vocabIds),
          buildVocabVisibilityFilter(contentMode)
        )
      );

    const visibleVocabIds = vocabRows.map((v) => v.id);
    const glossesByVocab = new Map<
      string,
      Array<typeof vocabularyGlosses.$inferSelect>
    >();

    if (visibleVocabIds.length > 0) {
      const glossRows = await db
        .select()
        .from(vocabularyGlosses)
        .where(
          and(
            inArray(vocabularyGlosses.vocabularyId, visibleVocabIds),
            buildGlossVisibilityFilter(contentMode)
          )
        );
      for (const gloss of glossRows) {
        const list = glossesByVocab.get(gloss.vocabularyId) ?? [];
        list.push(gloss);
        glossesByVocab.set(gloss.vocabularyId, list);
      }
    }

    vocabulary = vocabRows
      .sort((a, b) => (vocabOrder.get(a.id) ?? 0) - (vocabOrder.get(b.id) ?? 0))
      .map((v) => ({
        ...v,
        glosses: glossesByVocab.get(v.id) ?? [],
      }));
  }

  let sentences: Array<
    typeof sentenceItems.$inferSelect & {
      translations: Array<typeof sentenceTranslations.$inferSelect>;
    }
  > = [];

  if (sentenceIds.length > 0) {
    const sentenceRows = await db
      .select()
      .from(sentenceItems)
      .where(
        and(
          inArray(sentenceItems.id, sentenceIds),
          buildSentenceVisibilityFilter(contentMode)
        )
      );

    const visibleSentenceIds = sentenceRows.map((s) => s.id);
    const transBySentence = new Map<
      string,
      Array<typeof sentenceTranslations.$inferSelect>
    >();

    if (visibleSentenceIds.length > 0) {
      const transRows = await db
        .select()
        .from(sentenceTranslations)
        .where(
          and(
            inArray(sentenceTranslations.sentenceId, visibleSentenceIds),
            buildSentenceTranslationVisibilityFilter(contentMode)
          )
        );
      for (const trans of transRows) {
        const list = transBySentence.get(trans.sentenceId) ?? [];
        list.push(trans);
        transBySentence.set(trans.sentenceId, list);
      }
    }

    sentences = sentenceRows
      .sort(
        (a, b) =>
          (sentenceOrder.get(a.id) ?? 0) - (sentenceOrder.get(b.id) ?? 0)
      )
      .map((s) => ({
        ...s,
        translations: transBySentence.get(s.id) ?? [],
      }));
  }

  return NextResponse.json({
    contentMode,
    source: 'database',
    collection,
    vocabulary,
    sentences,
  });
}
