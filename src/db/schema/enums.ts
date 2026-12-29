import { pgEnum } from 'drizzle-orm/pg-core';

// --- Content Governance Enums (INV-2, INV-3, INV-4) ---
export const sourceTypeEnum = pgEnum('source_type', [
  'textbook',
  'ai_generated',
  'original',
  'licensed',
]);

export const licenseStatusEnum = pgEnum('license_status', [
  'private_only',
  'licensed_public',
  'original_public',
]);

export const reviewStatusEnum = pgEnum('review_status', [
  'draft',
  'reviewed',
  'published',
  'deprecated',
]);

export const mediaKindEnum = pgEnum('media_kind', [
  'audio_vocab',
  'audio_sentence',
]);

export const storageBucketEnum = pgEnum('storage_bucket', [
  'private',
  'public',
]);

export const collectionCategoryEnum = pgEnum('collection_category', [
  'textbook',
  'topic',
  'level',
  'explorer',
]);

export const collectionStatusEnum = pgEnum('collection_status', [
  'draft',
  'published',
  'archived',
]);

// --- Learner / Identity Enums ---
export const uiLocaleEnum = pgEnum('ui_locale', ['en', 'vi']);
export const themeModeEnum = pgEnum('theme_mode', ['light', 'dark', 'system']);
export const userRoleEnum = pgEnum('user_role', ['learner', 'curator']);
export const learningFocusEnum = pgEnum('learning_focus', [
  'balanced',
  'vocabulary',
  'reading_sentence',
  'listening',
]);

// --- Learning, Practice, FSRS & Mastery Enums (INV-6, INV-7) ---
export const itemTypeEnum = pgEnum('item_type', ['vocabulary', 'sentence']);

export const selectionStatusEnum = pgEnum('selection_status', [
  'selected',
  'studying',
  'paused',
  'archived',
]);

export const sessionModeEnum = pgEnum('session_mode', [
  'study',
  'review',
  'practice',
]);

export const exerciseTypeEnum = pgEnum('exercise_type', [
  'study_view',
  'recognition',
  'recall',
  'context',
  'controlled_cloze',
  'controlled_reorder',
  'self_graded_recall',
]);

export const fsrsStateEnum = pgEnum('fsrs_state', [
  'new',
  'learning',
  'review',
  'relearning',
]);

export const masteryStageEnum = pgEnum('mastery_stage', [
  'unseen',
  'encountered',
  'emerging',
  'reliable',
  'mastered',
]);

export const productionScopeEnum = pgEnum('production_scope', [
  'controlled_only',
]);

export const streakStatusEnum = pgEnum('streak_status', [
  'active',
  'rest_day',
  'recovering',
  'reset',
]);
