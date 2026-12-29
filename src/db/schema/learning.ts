import {
  boolean,
  date,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import {
  exerciseTypeEnum,
  fsrsStateEnum,
  itemTypeEnum,
  masteryStageEnum,
  productionScopeEnum,
  selectionStatusEnum,
  sessionModeEnum,
  streakStatusEnum,
} from './enums';
import { userProfiles } from './users';
import { collections } from './content';

export const userLearningSelections = pgTable(
  'user_learning_selections',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => userProfiles.id, { onDelete: 'cascade' }),
    itemType: itemTypeEnum('item_type').notNull(),
    itemId: uuid('item_id').notNull(),
    sourceCollectionId: uuid('source_collection_id').references(
      () => collections.id,
      { onDelete: 'set null' }
    ),
    status: selectionStatusEnum('status').notNull().default('selected'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique('user_learning_selections_unique').on(
      table.userId,
      table.itemType,
      table.itemId
    ),
    index('user_learning_selections_user_idx').on(table.userId, table.status),
  ]
);

export const studySessions = pgTable(
  'study_sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => userProfiles.id, { onDelete: 'cascade' }),
    mode: sessionModeEnum('mode').notNull(),
    targetMinutes: integer('target_minutes').notNull().default(15),
    activeDurationMs: integer('active_duration_ms').notNull().default(0),
    startedAt: timestamp('started_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    endedAt: timestamp('ended_at', { withTimezone: true }),
  },
  (table) => [index('study_sessions_user_idx').on(table.userId, table.startedAt)]
);

/**
 * Immutable append-only source of truth for all study, practice, and review
 * observations. Client-generated UUID `id` enables idempotency and future
 * Phase 5 offline outbox replay (ADR-002, ADR-004).
 */
export const reviewLogs = pgTable(
  'review_logs',
  {
    id: uuid('id').primaryKey(), // Client-generated idempotent event_id
    userId: uuid('user_id')
      .notNull()
      .references(() => userProfiles.id, { onDelete: 'cascade' }),
    itemType: itemTypeEnum('item_type').notNull(),
    itemId: uuid('item_id').notNull(),
    sessionId: uuid('session_id').references(() => studySessions.id, {
      onDelete: 'set null',
    }),
    exerciseType: exerciseTypeEnum('exercise_type').notNull(),
    isCorrect: boolean('is_correct'),
    fsrsRating: integer('fsrs_rating'), // 1=Again, 2=Hard, 3=Good, 4=Easy
    responseMs: integer('response_ms').notNull().default(0),
    clientCreatedAt: timestamp('client_created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    serverReceivedAt: timestamp('server_received_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    metadataJson: jsonb('metadata_json'),
  },
  (table) => [
    index('review_logs_user_item_idx').on(
      table.userId,
      table.itemType,
      table.itemId,
      table.clientCreatedAt
    ),
  ]
);

/**
 * FSRS scheduling state ONLY (answers: when should the learner review next).
 * Strictly separated from MasteryState per INV-6 and ADR-002.
 */
export const fsrsCardStates = pgTable(
  'fsrs_card_states',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => userProfiles.id, { onDelete: 'cascade' }),
    itemType: itemTypeEnum('item_type').notNull(),
    itemId: uuid('item_id').notNull(),
    state: fsrsStateEnum('state').notNull().default('new'),
    dueAt: timestamp('due_at', { withTimezone: true }).notNull().defaultNow(),
    stability: doublePrecision('stability').notNull().default(0),
    difficulty: doublePrecision('difficulty').notNull().default(0),
    elapsedDays: integer('elapsed_days').notNull().default(0),
    scheduledDays: integer('scheduled_days').notNull().default(0),
    reps: integer('reps').notNull().default(0),
    lapses: integer('lapses').notNull().default(0),
    lastReviewAt: timestamp('last_review_at', { withTimezone: true }),
    fsrsVersion: text('fsrs_version').notNull().default('ts-fsrs-4.5'),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.itemType, table.itemId] }),
    index('fsrs_due_idx').on(table.userId, table.dueAt),
  ]
);

/**
 * Four-dimension vocabulary mastery state ONLY (answers: what can the learner do).
 * Strictly separated from FsrsCardState per INV-6, INV-7, and ADR-002.
 */
export const masteryStates = pgTable(
  'mastery_states',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => userProfiles.id, { onDelete: 'cascade' }),
    itemType: itemTypeEnum('item_type').notNull(),
    itemId: uuid('item_id').notNull(),
    recognitionScore: integer('recognition_score').notNull().default(0),
    recallScore: integer('recall_score').notNull().default(0),
    contextScore: integer('context_score').notNull().default(0),
    controlledProductionScore: integer('controlled_production_score')
      .notNull()
      .default(0),
    selfGradedRecallCount: integer('self_graded_recall_count')
      .notNull()
      .default(0),
    selfGradedRecallSuccesses: integer('self_graded_recall_successes')
      .notNull()
      .default(0),
    overallStage: masteryStageEnum('overall_stage').notNull().default('unseen'),
    productionScopeNote: productionScopeEnum('production_scope_note')
      .notNull()
      .default('controlled_only'),
    downgradeCount: integer('downgrade_count').notNull().default(0),
    lastEvidenceAt: timestamp('last_evidence_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.itemType, table.itemId] }),
    index('mastery_stage_idx').on(table.userId, table.overallStage),
  ]
);

export const dailyProgress = pgTable(
  'daily_progress',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => userProfiles.id, { onDelete: 'cascade' }),
    localDate: date('local_date').notNull(),
    learnCount: integer('learn_count').notNull().default(0),
    learnTarget: integer('learn_target').notNull().default(6),
    practiceCount: integer('practice_count').notNull().default(0),
    practiceTarget: integer('practice_target').notNull().default(15),
    rememberSuccessCount: integer('remember_success_count')
      .notNull()
      .default(0),
    rememberAttemptCount: integer('remember_attempt_count')
      .notNull()
      .default(0),
    rememberTarget: integer('remember_target').notNull().default(10),
    activeDurationMs: integer('active_duration_ms').notNull().default(0),
    isRestDay: boolean('is_rest_day').notNull().default(false),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.localDate] })]
);

export const streakStates = pgTable('streak_states', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => userProfiles.id, { onDelete: 'cascade' }),
  currentStreakDays: integer('current_streak_days').notNull().default(0),
  longestStreakDays: integer('longest_streak_days').notNull().default(0),
  lastQualifyingDate: date('last_qualifying_date'),
  weeklyActiveDays: integer('weekly_active_days').notNull().default(0),
  recoveryCreditsRemaining: integer('recovery_credits_remaining')
    .notNull()
    .default(1),
  status: streakStatusEnum('status').notNull().default('active'),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});
