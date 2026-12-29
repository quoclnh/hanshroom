CREATE TYPE "public"."collection_category" AS ENUM('textbook', 'topic', 'level', 'explorer');--> statement-breakpoint
CREATE TYPE "public"."collection_status" AS ENUM('draft', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."exercise_type" AS ENUM('study_view', 'recognition', 'recall', 'context', 'controlled_cloze', 'controlled_reorder', 'self_graded_recall');--> statement-breakpoint
CREATE TYPE "public"."fsrs_state" AS ENUM('new', 'learning', 'review', 'relearning');--> statement-breakpoint
CREATE TYPE "public"."item_type" AS ENUM('vocabulary', 'sentence');--> statement-breakpoint
CREATE TYPE "public"."learning_focus" AS ENUM('balanced', 'vocabulary', 'reading_sentence', 'listening');--> statement-breakpoint
CREATE TYPE "public"."license_status" AS ENUM('private_only', 'licensed_public', 'original_public');--> statement-breakpoint
CREATE TYPE "public"."mastery_stage" AS ENUM('unseen', 'encountered', 'emerging', 'reliable', 'mastered');--> statement-breakpoint
CREATE TYPE "public"."media_kind" AS ENUM('audio_vocab', 'audio_sentence');--> statement-breakpoint
CREATE TYPE "public"."production_scope" AS ENUM('controlled_only');--> statement-breakpoint
CREATE TYPE "public"."review_status" AS ENUM('draft', 'reviewed', 'published', 'deprecated');--> statement-breakpoint
CREATE TYPE "public"."selection_status" AS ENUM('selected', 'studying', 'paused', 'archived');--> statement-breakpoint
CREATE TYPE "public"."session_mode" AS ENUM('study', 'review', 'practice');--> statement-breakpoint
CREATE TYPE "public"."source_type" AS ENUM('textbook', 'ai_generated', 'original', 'licensed');--> statement-breakpoint
CREATE TYPE "public"."storage_bucket" AS ENUM('private', 'public');--> statement-breakpoint
CREATE TYPE "public"."streak_status" AS ENUM('active', 'rest_day', 'recovering', 'reset');--> statement-breakpoint
CREATE TYPE "public"."theme_mode" AS ENUM('light', 'dark', 'system');--> statement-breakpoint
CREATE TYPE "public"."ui_locale" AS ENUM('en', 'vi');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('learner', 'curator');--> statement-breakpoint
CREATE TABLE "collection_items" (
	"collection_id" uuid NOT NULL,
	"item_type" "item_type" NOT NULL,
	"item_id" uuid NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "collection_items_collection_id_item_type_item_id_pk" PRIMARY KEY("collection_id","item_type","item_id")
);
--> statement-breakpoint
CREATE TABLE "collections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"category" "collection_category" NOT NULL,
	"title_en" text NOT NULL,
	"title_vi" text NOT NULL,
	"description_en" text DEFAULT '' NOT NULL,
	"description_vi" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"status" "collection_status" DEFAULT 'draft' NOT NULL,
	"source_attribution" text NOT NULL,
	"source_type" "source_type" NOT NULL,
	"license_status" "license_status" NOT NULL,
	"review_status" "review_status" DEFAULT 'draft' NOT NULL,
	"reviewed_by" text,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "collections_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "media_assets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" "media_kind" NOT NULL,
	"storage_bucket" "storage_bucket" NOT NULL,
	"storage_key" text NOT NULL,
	"mime_type" text DEFAULT 'audio/mpeg' NOT NULL,
	"duration_ms" integer,
	"speaker_label" text,
	"source_attribution" text NOT NULL,
	"source_type" "source_type" NOT NULL,
	"license_status" "license_status" NOT NULL,
	"review_status" "review_status" DEFAULT 'draft' NOT NULL,
	"reviewed_by" text,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sentence_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"traditional" text NOT NULL,
	"pinyin" text NOT NULL,
	"difficulty_level" text,
	"topic" text,
	"grammar_tags" text[] DEFAULT '{}' NOT NULL,
	"audio_asset_id" uuid,
	"source_attribution" text NOT NULL,
	"source_type" "source_type" NOT NULL,
	"license_status" "license_status" NOT NULL,
	"review_status" "review_status" DEFAULT 'draft' NOT NULL,
	"reviewed_by" text,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sentence_translations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sentence_id" uuid NOT NULL,
	"locale" "ui_locale" NOT NULL,
	"translation" text NOT NULL,
	"source_attribution" text NOT NULL,
	"source_type" "source_type" NOT NULL,
	"license_status" "license_status" NOT NULL,
	"review_status" "review_status" DEFAULT 'draft' NOT NULL,
	"reviewed_by" text,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sentence_vocabulary_links" (
	"sentence_id" uuid NOT NULL,
	"vocabulary_id" uuid NOT NULL,
	"is_target" boolean DEFAULT true NOT NULL,
	"token_span" jsonb,
	CONSTRAINT "sentence_vocabulary_links_sentence_id_vocabulary_id_pk" PRIMARY KEY("sentence_id","vocabulary_id")
);
--> statement-breakpoint
CREATE TABLE "vocabulary_glosses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vocabulary_id" uuid NOT NULL,
	"locale" "ui_locale" NOT NULL,
	"meaning" text NOT NULL,
	"sino_vietnamese" text,
	"explanation" text,
	"source_attribution" text NOT NULL,
	"source_type" "source_type" NOT NULL,
	"license_status" "license_status" NOT NULL,
	"review_status" "review_status" DEFAULT 'draft' NOT NULL,
	"reviewed_by" text,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vocabulary_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"traditional" text NOT NULL,
	"simplified" text,
	"pinyin" text NOT NULL,
	"part_of_speech" text,
	"tocfl_level" text,
	"textbook_ref" text,
	"character_breakdown_json" jsonb,
	"audio_asset_id" uuid,
	"source_attribution" text NOT NULL,
	"source_type" "source_type" NOT NULL,
	"license_status" "license_status" NOT NULL,
	"review_status" "review_status" DEFAULT 'draft' NOT NULL,
	"reviewed_by" text,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_preferences" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"daily_time_minutes" integer DEFAULT 15 NOT NULL,
	"learning_focus" "learning_focus" DEFAULT 'balanced' NOT NULL,
	"show_pinyin_default" boolean DEFAULT true NOT NULL,
	"show_secondary_locale" boolean DEFAULT false NOT NULL,
	"timezone" text DEFAULT 'UTC' NOT NULL,
	"fsrs_target_retention" text DEFAULT '0.90' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_profiles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"display_name" text DEFAULT 'Learner' NOT NULL,
	"ui_locale" "ui_locale" DEFAULT 'en' NOT NULL,
	"theme" "theme_mode" DEFAULT 'light' NOT NULL,
	"role" "user_role" DEFAULT 'learner' NOT NULL,
	"onboarding_completed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "daily_progress" (
	"user_id" uuid NOT NULL,
	"local_date" date NOT NULL,
	"learn_count" integer DEFAULT 0 NOT NULL,
	"learn_target" integer DEFAULT 6 NOT NULL,
	"practice_count" integer DEFAULT 0 NOT NULL,
	"practice_target" integer DEFAULT 15 NOT NULL,
	"remember_success_count" integer DEFAULT 0 NOT NULL,
	"remember_attempt_count" integer DEFAULT 0 NOT NULL,
	"remember_target" integer DEFAULT 10 NOT NULL,
	"active_duration_ms" integer DEFAULT 0 NOT NULL,
	"is_rest_day" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "daily_progress_user_id_local_date_pk" PRIMARY KEY("user_id","local_date")
);
--> statement-breakpoint
CREATE TABLE "fsrs_card_states" (
	"user_id" uuid NOT NULL,
	"item_type" "item_type" NOT NULL,
	"item_id" uuid NOT NULL,
	"state" "fsrs_state" DEFAULT 'new' NOT NULL,
	"due_at" timestamp with time zone DEFAULT now() NOT NULL,
	"stability" double precision DEFAULT 0 NOT NULL,
	"difficulty" double precision DEFAULT 0 NOT NULL,
	"elapsed_days" integer DEFAULT 0 NOT NULL,
	"scheduled_days" integer DEFAULT 0 NOT NULL,
	"reps" integer DEFAULT 0 NOT NULL,
	"lapses" integer DEFAULT 0 NOT NULL,
	"last_review_at" timestamp with time zone,
	"fsrs_version" text DEFAULT 'ts-fsrs-4.5' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fsrs_card_states_user_id_item_type_item_id_pk" PRIMARY KEY("user_id","item_type","item_id")
);
--> statement-breakpoint
CREATE TABLE "mastery_states" (
	"user_id" uuid NOT NULL,
	"item_type" "item_type" NOT NULL,
	"item_id" uuid NOT NULL,
	"recognition_score" integer DEFAULT 0 NOT NULL,
	"recall_score" integer DEFAULT 0 NOT NULL,
	"context_score" integer DEFAULT 0 NOT NULL,
	"controlled_production_score" integer DEFAULT 0 NOT NULL,
	"self_graded_recall_count" integer DEFAULT 0 NOT NULL,
	"self_graded_recall_successes" integer DEFAULT 0 NOT NULL,
	"overall_stage" "mastery_stage" DEFAULT 'unseen' NOT NULL,
	"production_scope_note" "production_scope" DEFAULT 'controlled_only' NOT NULL,
	"downgrade_count" integer DEFAULT 0 NOT NULL,
	"last_evidence_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "mastery_states_user_id_item_type_item_id_pk" PRIMARY KEY("user_id","item_type","item_id")
);
--> statement-breakpoint
CREATE TABLE "review_logs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"item_type" "item_type" NOT NULL,
	"item_id" uuid NOT NULL,
	"session_id" uuid,
	"exercise_type" "exercise_type" NOT NULL,
	"is_correct" boolean,
	"fsrs_rating" integer,
	"response_ms" integer DEFAULT 0 NOT NULL,
	"client_created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"server_received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"metadata_json" jsonb
);
--> statement-breakpoint
CREATE TABLE "streak_states" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"current_streak_days" integer DEFAULT 0 NOT NULL,
	"longest_streak_days" integer DEFAULT 0 NOT NULL,
	"last_qualifying_date" date,
	"weekly_active_days" integer DEFAULT 0 NOT NULL,
	"recovery_credits_remaining" integer DEFAULT 1 NOT NULL,
	"status" "streak_status" DEFAULT 'active' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "study_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"mode" "session_mode" NOT NULL,
	"target_minutes" integer DEFAULT 15 NOT NULL,
	"active_duration_ms" integer DEFAULT 0 NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "user_learning_selections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"item_type" "item_type" NOT NULL,
	"item_id" uuid NOT NULL,
	"source_collection_id" uuid,
	"status" "selection_status" DEFAULT 'selected' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_learning_selections_unique" UNIQUE("user_id","item_type","item_id")
);
--> statement-breakpoint
ALTER TABLE "collection_items" ADD CONSTRAINT "collection_items_collection_id_collections_id_fk" FOREIGN KEY ("collection_id") REFERENCES "public"."collections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sentence_items" ADD CONSTRAINT "sentence_items_audio_asset_id_media_assets_id_fk" FOREIGN KEY ("audio_asset_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sentence_translations" ADD CONSTRAINT "sentence_translations_sentence_id_sentence_items_id_fk" FOREIGN KEY ("sentence_id") REFERENCES "public"."sentence_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sentence_vocabulary_links" ADD CONSTRAINT "sentence_vocabulary_links_sentence_id_sentence_items_id_fk" FOREIGN KEY ("sentence_id") REFERENCES "public"."sentence_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sentence_vocabulary_links" ADD CONSTRAINT "sentence_vocabulary_links_vocabulary_id_vocabulary_items_id_fk" FOREIGN KEY ("vocabulary_id") REFERENCES "public"."vocabulary_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vocabulary_glosses" ADD CONSTRAINT "vocabulary_glosses_vocabulary_id_vocabulary_items_id_fk" FOREIGN KEY ("vocabulary_id") REFERENCES "public"."vocabulary_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vocabulary_items" ADD CONSTRAINT "vocabulary_items_audio_asset_id_media_assets_id_fk" FOREIGN KEY ("audio_asset_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_user_id_user_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "daily_progress" ADD CONSTRAINT "daily_progress_user_id_user_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fsrs_card_states" ADD CONSTRAINT "fsrs_card_states_user_id_user_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mastery_states" ADD CONSTRAINT "mastery_states_user_id_user_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_logs" ADD CONSTRAINT "review_logs_user_id_user_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_logs" ADD CONSTRAINT "review_logs_session_id_study_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."study_sessions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "streak_states" ADD CONSTRAINT "streak_states_user_id_user_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "study_sessions" ADD CONSTRAINT "study_sessions_user_id_user_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_learning_selections" ADD CONSTRAINT "user_learning_selections_user_id_user_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_learning_selections" ADD CONSTRAINT "user_learning_selections_source_collection_id_collections_id_fk" FOREIGN KEY ("source_collection_id") REFERENCES "public"."collections"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "collections_status_license_idx" ON "collections" USING btree ("review_status","license_status");--> statement-breakpoint
CREATE INDEX "media_assets_status_license_idx" ON "media_assets" USING btree ("review_status","license_status");--> statement-breakpoint
CREATE INDEX "sentence_status_license_idx" ON "sentence_items" USING btree ("review_status","license_status");--> statement-breakpoint
CREATE INDEX "sentence_trans_sent_locale_idx" ON "sentence_translations" USING btree ("sentence_id","locale");--> statement-breakpoint
CREATE INDEX "vocab_gloss_vocab_locale_idx" ON "vocabulary_glosses" USING btree ("vocabulary_id","locale");--> statement-breakpoint
CREATE INDEX "vocab_status_license_idx" ON "vocabulary_items" USING btree ("review_status","license_status");--> statement-breakpoint
CREATE INDEX "vocab_textbook_ref_idx" ON "vocabulary_items" USING btree ("textbook_ref");--> statement-breakpoint
CREATE INDEX "fsrs_due_idx" ON "fsrs_card_states" USING btree ("user_id","due_at");--> statement-breakpoint
CREATE INDEX "mastery_stage_idx" ON "mastery_states" USING btree ("user_id","overall_stage");--> statement-breakpoint
CREATE INDEX "review_logs_user_item_idx" ON "review_logs" USING btree ("user_id","item_type","item_id","client_created_at");--> statement-breakpoint
CREATE INDEX "study_sessions_user_idx" ON "study_sessions" USING btree ("user_id","started_at");--> statement-breakpoint
CREATE INDEX "user_learning_selections_user_idx" ON "user_learning_selections" USING btree ("user_id","status");