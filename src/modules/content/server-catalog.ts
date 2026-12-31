import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from '@/db';
import {
  collectionItems,
  collections,
  sentenceItems,
  sentenceTranslations,
  sentenceVocabularyLinks,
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
} from './queries';
import { getAppContentMode } from './schemas';

export interface CatalogCollectionSummary {
  slug: string;
  category: 'textbook' | 'topic' | 'level' | 'explorer';
  titleEn: string;
  titleVi: string;
  descriptionEn: string;
  descriptionVi: string;
  licenseStatus: 'private_only' | 'licensed_public' | 'original_public';
  itemCount: number;
}

export interface CatalogVocabCard {
  id: string;
  traditional: string;
  pinyin: string;
  partOfSpeech: string | null;
  level: string | null;
  meaningEn: string;
  meaningVi: string;
  sinoVietnamese: string | null;
  examples: {
    id: string;
    traditional: string;
    pinyin: string;
    translationEn: string;
    translationVi: string;
  }[];
}

export interface CatalogSentenceCard {
  id: string;
  traditional: string;
  pinyin: string;
  difficultyLevel: string | null;
  topic: string | null;
  grammarTags: string[];
  translationEn: string;
  translationVi: string;
}

/**
 * Loads published collections with item counts from live Postgres when
 * configured, falling back to the filtered synthetic starter fixture in
 * CI / offline preview environments (INV-1, INV-4).
 */
export async function loadPublishedCollections(): Promise<{
  source: 'database' | 'synthetic-preview';
  collections: CatalogCollectionSummary[];
}> {
  const contentMode = getAppContentMode();

  if (!isDatabaseConfigured()) {
    const synth = getFilteredSyntheticCatalog(contentMode);
    return {
      source: 'synthetic-preview',
      collections: synth.collections.map((c) => ({
        slug: c.slug,
        category: c.category,
        titleEn: c.titleEn,
        titleVi: c.titleVi,
        descriptionEn: c.descriptionEn,
        descriptionVi: c.descriptionVi,
        licenseStatus: c.licenseStatus,
        itemCount:
          c.slug === 'starter-greetings-original'
            ? synth.vocabulary.length
            : synth.sentences.length,
      })),
    };
  }

  try {
    const db = getDb();
    const rows = await db
      .select({
        id: collections.id,
        slug: collections.slug,
        category: collections.category,
        titleEn: collections.titleEn,
        titleVi: collections.titleVi,
        descriptionEn: collections.descriptionEn,
        descriptionVi: collections.descriptionVi,
        licenseStatus: collections.licenseStatus,
        itemCount: sql<number>`COALESCE(COUNT(${collectionItems.itemId}), 0)::int`,
      })
      .from(collections)
      .leftJoin(collectionItems, eq(collectionItems.collectionId, collections.id))
      .where(buildCollectionVisibilityFilter(contentMode))
      .groupBy(collections.id)
      .orderBy(asc(collections.sortOrder));

    if (rows.length > 0) {
      return {
        source: 'database',
        collections: rows.map((r) => ({
          slug: r.slug,
          category: r.category,
          titleEn: r.titleEn,
          titleVi: r.titleVi,
          descriptionEn: r.descriptionEn,
          descriptionVi: r.descriptionVi,
          licenseStatus: r.licenseStatus,
          itemCount: r.itemCount,
        })),
      };
    }
  } catch {
    // Graceful fallback if DB is temporarily unreachable
  }

  const synth = getFilteredSyntheticCatalog(contentMode);
  return {
    source: 'synthetic-preview',
    collections: synth.collections.map((c) => ({
      slug: c.slug,
      category: c.category,
      titleEn: c.titleEn,
      titleVi: c.titleVi,
      descriptionEn: c.descriptionEn,
      descriptionVi: c.descriptionVi,
      licenseStatus: c.licenseStatus,
      itemCount: synth.vocabulary.length,
    })),
  };
}

/**
 * Loads published vocabulary cards (with EN/VI glosses + linked bilingual examples)
 * for a given collection slug (or overall catalog when slug omitted).
 */
export async function loadStudyVocabForCollection(
  collectionSlug?: string,
  limit: number = 30
): Promise<{
  source: 'database' | 'synthetic-preview';
  collectionTitleEn: string;
  collectionTitleVi: string;
  items: CatalogVocabCard[];
  sentences: CatalogSentenceCard[];
}> {
  const contentMode = getAppContentMode();

  const syntheticFallback = () => {
    const synth = getFilteredSyntheticCatalog(contentMode);
    return {
      source: 'synthetic-preview' as const,
      collectionTitleEn: 'Starter Preview',
      collectionTitleVi: 'Mẫu khởi đầu',
      items: synth.vocabulary.map((v) => ({
        id: v.id ?? v.traditional,
        traditional: v.traditional,
        pinyin: v.pinyin,
        partOfSpeech: v.partOfSpeech ?? null,
        level: v.tocflLevel ?? 'A1',
        meaningEn: v.glosses.find((g) => g.locale === 'en')?.meaning ?? '',
        meaningVi: v.glosses.find((g) => g.locale === 'vi')?.meaning ?? '',
        sinoVietnamese:
          v.glosses.find((g) => g.locale === 'vi')?.sinoVietnamese ?? null,
        examples: synth.sentences.slice(0, 1).map((s) => ({
          id: s.id ?? s.traditional,
          traditional: s.traditional,
          pinyin: s.pinyin,
          translationEn:
            s.translations.find((t) => t.locale === 'en')?.translation ?? '',
          translationVi:
            s.translations.find((t) => t.locale === 'vi')?.translation ?? '',
        })),
      })),
      sentences: synth.sentences.map((s) => ({
        id: s.id ?? s.traditional,
        traditional: s.traditional,
        pinyin: s.pinyin,
        difficultyLevel: s.difficultyLevel ?? 'A1',
        topic: s.topic ?? null,
        grammarTags: s.grammarTags ?? [],
        translationEn:
          s.translations.find((t) => t.locale === 'en')?.translation ?? '',
        translationVi:
          s.translations.find((t) => t.locale === 'vi')?.translation ?? '',
      })),
    };
  };

  if (!isDatabaseConfigured()) return syntheticFallback();

  try {
    const db = getDb();
    let vocabIds: string[] = [];
    let sentenceIds: string[] = [];
    let titleEn = 'My Learning';
    let titleVi = 'Đang học';

    if (collectionSlug) {
      const [col] = await db
        .select({
          id: collections.id,
          titleEn: collections.titleEn,
          titleVi: collections.titleVi,
        })
        .from(collections)
        .where(
          and(
            eq(collections.slug, collectionSlug),
            buildCollectionVisibilityFilter(contentMode)
          )
        )
        .limit(1);

      if (!col) return syntheticFallback();
      titleEn = col.titleEn;
      titleVi = col.titleVi;

      const links = await db
        .select({
          itemType: collectionItems.itemType,
          itemId: collectionItems.itemId,
        })
        .from(collectionItems)
        .where(eq(collectionItems.collectionId, col.id))
        .orderBy(asc(collectionItems.sortOrder))
        .limit(limit);

      vocabIds = links.filter((l) => l.itemType === 'vocabulary').map((l) => l.itemId);
      sentenceIds = links.filter((l) => l.itemType === 'sentence').map((l) => l.itemId);
    } else {
      const vRows = await db
        .select({ id: vocabularyItems.id })
        .from(vocabularyItems)
        .where(buildVocabVisibilityFilter(contentMode))
        .orderBy(asc(vocabularyItems.tocflLevel), asc(vocabularyItems.textbookRef))
        .limit(limit);
      vocabIds = vRows.map((v) => v.id);

      const sRows = await db
        .select({ id: sentenceItems.id })
        .from(sentenceItems)
        .where(buildSentenceVisibilityFilter(contentMode))
        .limit(12);
      sentenceIds = sRows.map((s) => s.id);
    }

    const items: CatalogVocabCard[] = [];
    if (vocabIds.length > 0) {
      const [vRows, gRows, svLinks] = await Promise.all([
        db
          .select({
            id: vocabularyItems.id,
            traditional: vocabularyItems.traditional,
            pinyin: vocabularyItems.pinyin,
            partOfSpeech: vocabularyItems.partOfSpeech,
            tocflLevel: vocabularyItems.tocflLevel,
          })
          .from(vocabularyItems)
          .where(
            and(
              inArray(vocabularyItems.id, vocabIds),
              buildVocabVisibilityFilter(contentMode)
            )
          ),
        db
          .select({
            vocabularyId: vocabularyGlosses.vocabularyId,
            locale: vocabularyGlosses.locale,
            meaning: vocabularyGlosses.meaning,
            sinoVietnamese: vocabularyGlosses.sinoVietnamese,
          })
          .from(vocabularyGlosses)
          .where(
            and(
              inArray(vocabularyGlosses.vocabularyId, vocabIds),
              buildGlossVisibilityFilter(contentMode)
            )
          ),
        db
          .select({
            vocabularyId: sentenceVocabularyLinks.vocabularyId,
            sentenceId: sentenceVocabularyLinks.sentenceId,
          })
          .from(sentenceVocabularyLinks)
          .where(inArray(sentenceVocabularyLinks.vocabularyId, vocabIds))
          .limit(vocabIds.length * 3),
      ]);

      const exSentenceIds = Array.from(new Set(svLinks.map((l) => l.sentenceId)));
      const [exRows, exTrRows] =
        exSentenceIds.length > 0
          ? await Promise.all([
              db
                .select({
                  id: sentenceItems.id,
                  traditional: sentenceItems.traditional,
                  pinyin: sentenceItems.pinyin,
                })
                .from(sentenceItems)
                .where(
                  and(
                    inArray(sentenceItems.id, exSentenceIds),
                    buildSentenceVisibilityFilter(contentMode)
                  )
                ),
              db
                .select({
                  sentenceId: sentenceTranslations.sentenceId,
                  locale: sentenceTranslations.locale,
                  translation: sentenceTranslations.translation,
                })
                .from(sentenceTranslations)
                .where(
                  and(
                    inArray(sentenceTranslations.sentenceId, exSentenceIds),
                    buildSentenceTranslationVisibilityFilter(contentMode)
                  )
                ),
            ])
          : [[], []];

      const exById = new Map(exRows.map((e) => [e.id, e]));
      const exTrById = new Map<string, { en: string; vi: string }>();
      for (const tr of exTrRows) {
        const cur = exTrById.get(tr.sentenceId) ?? { en: '', vi: '' };
        if (tr.locale === 'en') cur.en = tr.translation;
        if (tr.locale === 'vi') cur.vi = tr.translation;
        exTrById.set(tr.sentenceId, cur);
      }

      const vById = new Map(vRows.map((v) => [v.id, v]));
      for (const id of vocabIds) {
        const v = vById.get(id);
        if (!v) continue;
        const gs = gRows.filter((g) => g.vocabularyId === id);
        const enGloss = gs.find((g) => g.locale === 'en');
        const viGloss = gs.find((g) => g.locale === 'vi');
        const linkedSids = svLinks
          .filter((l) => l.vocabularyId === id)
          .map((l) => l.sentenceId)
          .slice(0, 2);
        const examples = linkedSids
          .map((sid) => {
            const s = exById.get(sid);
            if (!s) return null;
            const tr = exTrById.get(sid) ?? { en: '', vi: '' };
            return {
              id: s.id,
              traditional: s.traditional,
              pinyin: s.pinyin,
              translationEn: tr.en,
              translationVi: tr.vi,
            };
          })
          .filter((x): x is NonNullable<typeof x> => x !== null);

        items.push({
          id: v.id,
          traditional: v.traditional,
          pinyin: v.pinyin,
          partOfSpeech: v.partOfSpeech,
          level: v.tocflLevel,
          meaningEn: enGloss?.meaning ?? viGloss?.meaning ?? '',
          meaningVi: viGloss?.meaning ?? enGloss?.meaning ?? '',
          sinoVietnamese: viGloss?.sinoVietnamese ?? null,
          examples,
        });
      }
    }

    const sentences: CatalogSentenceCard[] = [];
    if (sentenceIds.length > 0) {
      const [sRows, trRows] = await Promise.all([
        db
          .select({
            id: sentenceItems.id,
            traditional: sentenceItems.traditional,
            pinyin: sentenceItems.pinyin,
            difficultyLevel: sentenceItems.difficultyLevel,
            topic: sentenceItems.topic,
            grammarTags: sentenceItems.grammarTags,
          })
          .from(sentenceItems)
          .where(
            and(
              inArray(sentenceItems.id, sentenceIds),
              buildSentenceVisibilityFilter(contentMode)
            )
          ),
        db
          .select({
            sentenceId: sentenceTranslations.sentenceId,
            locale: sentenceTranslations.locale,
            translation: sentenceTranslations.translation,
          })
          .from(sentenceTranslations)
          .where(
            and(
              inArray(sentenceTranslations.sentenceId, sentenceIds),
              buildSentenceTranslationVisibilityFilter(contentMode)
            )
          ),
      ]);

      for (const s of sRows) {
        const trs = trRows.filter((t) => t.sentenceId === s.id);
        sentences.push({
          id: s.id,
          traditional: s.traditional,
          pinyin: s.pinyin,
          difficultyLevel: s.difficultyLevel,
          topic: s.topic,
          grammarTags: s.grammarTags ?? [],
          translationEn:
            trs.find((t) => t.locale === 'en')?.translation ??
            trs.find((t) => t.locale === 'vi')?.translation ??
            '',
          translationVi:
            trs.find((t) => t.locale === 'vi')?.translation ??
            trs.find((t) => t.locale === 'en')?.translation ??
            '',
        });
      }
    }

    return {
      source: 'database',
      collectionTitleEn: titleEn,
      collectionTitleVi: titleVi,
      items,
      sentences,
    };
  } catch {
    return syntheticFallback();
  }
}
