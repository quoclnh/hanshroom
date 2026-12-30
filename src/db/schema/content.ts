import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import {
  collectionCategoryEnum,
  collectionStatusEnum,
  itemTypeEnum,
  licenseStatusEnum,
  mediaKindEnum,
  reviewStatusEnum,
  sourceTypeEnum,
  storageBucketEnum,
  uiLocaleEnum,
} from './enums';

/**
 * Reusable governance columns attached independently to every content entity
 * and media asset per INV-2 and INV-3.
 */
const governanceColumns = {
  sourceAttribution: text('source_attribution').notNull(),
  sourceType: sourceTypeEnum('source_type').notNull(),
  licenseStatus: licenseStatusEnum('license_status').notNull(),
  reviewStatus: reviewStatusEnum('review_status').notNull().default('draft'),
  reviewedBy: text('reviewed_by'),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
};

export const mediaAssets = pgTable(
  'media_assets',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    kind: mediaKindEnum('kind').notNull(),
    storageBucket: storageBucketEnum('storage_bucket').notNull(),
    storageKey: text('storage_key').notNull(),
    mimeType: text('mime_type').notNull().default('audio/mpeg'),
    durationMs: integer('duration_ms'),
    speakerLabel: text('speaker_label'),
    ...governanceColumns,
  },
  (table) => [
    index('media_assets_status_license_idx').on(
      table.reviewStatus,
      table.licenseStatus
    ),
  ]
);

export const vocabularyItems = pgTable(
  'vocabulary_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    traditional: text('traditional').notNull(),
    simplified: text('simplified'),
    pinyin: text('pinyin').notNull(),
    partOfSpeech: text('part_of_speech'),
    tocflLevel: text('tocfl_level'),
    textbookRef: text('textbook_ref'),
    characterBreakdownJson: jsonb('character_breakdown_json'),
    audioAssetId: uuid('audio_asset_id').references(() => mediaAssets.id, {
      onDelete: 'set null',
    }),
    ...governanceColumns,
  },
  (table) => [
    index('vocab_status_license_idx').on(
      table.reviewStatus,
      table.licenseStatus
    ),
    index('vocab_textbook_ref_idx').on(table.textbookRef),
  ]
);

export const vocabularyGlosses = pgTable(
  'vocabulary_glosses',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    vocabularyId: uuid('vocabulary_id')
      .notNull()
      .references(() => vocabularyItems.id, { onDelete: 'cascade' }),
    locale: uiLocaleEnum('locale').notNull(),
    meaning: text('meaning').notNull(),
    sinoVietnamese: text('sino_vietnamese'),
    explanation: text('explanation'),
    ...governanceColumns,
  },
  (table) => [
    index('vocab_gloss_vocab_locale_idx').on(table.vocabularyId, table.locale),
  ]
);

export const sentenceItems = pgTable(
  'sentence_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    traditional: text('traditional').notNull(),
    pinyin: text('pinyin').notNull(),
    difficultyLevel: text('difficulty_level'),
    topic: text('topic'),
    grammarTags: text('grammar_tags').array().notNull().default([]),
    audioAssetId: uuid('audio_asset_id').references(() => mediaAssets.id, {
      onDelete: 'set null',
    }),
    ...governanceColumns,
  },
  (table) => [
    index('sentence_status_license_idx').on(
      table.reviewStatus,
      table.licenseStatus
    ),
  ]
);

export const sentenceTranslations = pgTable(
  'sentence_translations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    sentenceId: uuid('sentence_id')
      .notNull()
      .references(() => sentenceItems.id, { onDelete: 'cascade' }),
    locale: uiLocaleEnum('locale').notNull(),
    translation: text('translation').notNull(),
    ...governanceColumns,
  },
  (table) => [
    index('sentence_trans_sent_locale_idx').on(table.sentenceId, table.locale),
  ]
);

export const sentenceVocabularyLinks = pgTable(
  'sentence_vocabulary_links',
  {
    sentenceId: uuid('sentence_id')
      .notNull()
      .references(() => sentenceItems.id, { onDelete: 'cascade' }),
    vocabularyId: uuid('vocabulary_id')
      .notNull()
      .references(() => vocabularyItems.id, { onDelete: 'cascade' }),
    isTarget: boolean('is_target').notNull().default(true),
    tokenSpan: jsonb('token_span'),
  },
  (table) => [
    primaryKey({ columns: [table.sentenceId, table.vocabularyId] }),
    index('sentence_vocab_links_vocab_idx').on(table.vocabularyId),
  ]
);

export const collections = pgTable(
  'collections',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull().unique(),
    category: collectionCategoryEnum('category').notNull(),
    titleEn: text('title_en').notNull(),
    titleVi: text('title_vi').notNull(),
    descriptionEn: text('description_en').notNull().default(''),
    descriptionVi: text('description_vi').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    status: collectionStatusEnum('status').notNull().default('draft'),
    ...governanceColumns,
  },
  (table) => [
    index('collections_status_license_idx').on(
      table.reviewStatus,
      table.licenseStatus
    ),
  ]
);

export const collectionItems = pgTable(
  'collection_items',
  {
    collectionId: uuid('collection_id')
      .notNull()
      .references(() => collections.id, { onDelete: 'cascade' }),
    itemType: itemTypeEnum('item_type').notNull(),
    itemId: uuid('item_id').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
  },
  (table) => [
    primaryKey({
      columns: [table.collectionId, table.itemType, table.itemId],
    }),
  ]
);
