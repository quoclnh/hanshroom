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
  type ContentMode,
} from './schemas';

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
