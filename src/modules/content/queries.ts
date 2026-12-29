import { and, eq, inArray, type SQL } from 'drizzle-orm';
import {
  collections,
  mediaAssets,
  sentenceItems,
  sentenceTranslations,
  vocabularyGlosses,
  vocabularyItems,
} from '@/db/schema';
import {
  getAppContentMode,
  isDeliverableToLearner,
  type ContentMode,
} from './schemas';
import { SYNTHETIC_TEST_SEED } from './synthetic-fixture';

/**
 * Hard query guard builders enforcing INV-1 (published-only) and INV-4
 * (exclude private_only in public mode) across every learner-facing query.
 */
export function buildVocabVisibilityFilter(
  contentMode: ContentMode = getAppContentMode()
): SQL {
  const conditions: SQL[] = [eq(vocabularyItems.reviewStatus, 'published')];
  if (contentMode === 'public') {
    conditions.push(
      inArray(vocabularyItems.licenseStatus, [
        'licensed_public',
        'original_public',
      ])
    );
  }
  return and(...conditions)!;
}

export function buildSentenceVisibilityFilter(
  contentMode: ContentMode = getAppContentMode()
): SQL {
  const conditions: SQL[] = [eq(sentenceItems.reviewStatus, 'published')];
  if (contentMode === 'public') {
    conditions.push(
      inArray(sentenceItems.licenseStatus, [
        'licensed_public',
        'original_public',
      ])
    );
  }
  return and(...conditions)!;
}

export function buildCollectionVisibilityFilter(
  contentMode: ContentMode = getAppContentMode()
): SQL {
  const conditions: SQL[] = [
    eq(collections.reviewStatus, 'published'),
    eq(collections.status, 'published'),
  ];
  if (contentMode === 'public') {
    conditions.push(
      inArray(collections.licenseStatus, ['licensed_public', 'original_public'])
    );
  }
  return and(...conditions)!;
}

export function buildGlossVisibilityFilter(
  contentMode: ContentMode = getAppContentMode()
): SQL {
  const conditions: SQL[] = [eq(vocabularyGlosses.reviewStatus, 'published')];
  if (contentMode === 'public') {
    conditions.push(
      inArray(vocabularyGlosses.licenseStatus, [
        'licensed_public',
        'original_public',
      ])
    );
  }
  return and(...conditions)!;
}

export function buildSentenceTranslationVisibilityFilter(
  contentMode: ContentMode = getAppContentMode()
): SQL {
  const conditions: SQL[] = [
    eq(sentenceTranslations.reviewStatus, 'published'),
  ];
  if (contentMode === 'public') {
    conditions.push(
      inArray(sentenceTranslations.licenseStatus, [
        'licensed_public',
        'original_public',
      ])
    );
  }
  return and(...conditions)!;
}

export function buildMediaVisibilityFilter(
  contentMode: ContentMode = getAppContentMode()
): SQL {
  const conditions: SQL[] = [eq(mediaAssets.reviewStatus, 'published')];
  if (contentMode === 'public') {
    conditions.push(
      inArray(mediaAssets.licenseStatus, ['licensed_public', 'original_public'])
    );
  }
  return and(...conditions)!;
}

/**
 * Pure helper returning the synthetic published catalog filtered by the same
 * INV-1 & INV-4 guards. Used for automated testing and local preview when DB
 * credentials are not yet configured.
 */
export function getFilteredSyntheticCatalog(
  contentMode: ContentMode = getAppContentMode()
) {
  return {
    collections: SYNTHETIC_TEST_SEED.collections.filter(
      (c) => c.status === 'published' && isDeliverableToLearner(c, contentMode)
    ),
    vocabulary: SYNTHETIC_TEST_SEED.vocabulary
      .filter((v) => isDeliverableToLearner(v, contentMode))
      .map((v) => ({
        ...v,
        glosses: v.glosses.filter((g) =>
          isDeliverableToLearner(g, contentMode)
        ),
      })),
    sentences: SYNTHETIC_TEST_SEED.sentences
      .filter((s) => isDeliverableToLearner(s, contentMode))
      .map((s) => ({
        ...s,
        translations: s.translations.filter((t) =>
          isDeliverableToLearner(t, contentMode)
        ),
      })),
  };
}
