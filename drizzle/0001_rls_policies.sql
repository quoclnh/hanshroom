-- =============================================================================
-- hanshroom — PostgreSQL Row-Level Security (RLS) Policies
-- Defense-in-depth enforcing INV-1 (published-only), INV-4 (private vs public),
-- and INV-8 (strict cross-user data isolation).
-- =============================================================================

-- Pure-Postgres compatibility shim (skipped on real Supabase where auth.uid() exists)
DO $$
BEGIN
  IF to_regprocedure('auth.uid()') IS NULL THEN
    CREATE SCHEMA IF NOT EXISTS auth;
    CREATE FUNCTION auth.uid() RETURNS uuid AS $fn$
      SELECT NULLIF(current_setting('app.current_user_id', true), '')::uuid;
    $fn$ LANGUAGE sql STABLE;
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 1. User-Owned Tables (INV-8: strict user_id ownership)
-- -----------------------------------------------------------------------------
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS user_profiles_self_select ON public.user_profiles;
CREATE POLICY user_profiles_self_select ON public.user_profiles
  FOR SELECT USING (id = auth.uid());
DROP POLICY IF EXISTS user_profiles_self_insert ON public.user_profiles;
CREATE POLICY user_profiles_self_insert ON public.user_profiles
  FOR INSERT WITH CHECK (id = auth.uid() AND role = 'learner');
DROP POLICY IF EXISTS user_profiles_self_update ON public.user_profiles;
CREATE POLICY user_profiles_self_update ON public.user_profiles
  FOR UPDATE USING (id = auth.uid())
  WITH CHECK (id = auth.uid() AND role = (SELECT p.role FROM public.user_profiles p WHERE p.id = auth.uid()));

-- Prevent self-escalation of role via PostgREST/API roles
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'REVOKE INSERT (role), UPDATE (role) ON public.user_profiles FROM authenticated';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON public.user_profiles FROM anon';
  END IF;
END $$;

ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS user_preferences_self_all ON public.user_preferences;
CREATE POLICY user_preferences_self_all ON public.user_preferences
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE public.user_learning_selections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS user_learning_selections_self_all ON public.user_learning_selections;
CREATE POLICY user_learning_selections_self_all ON public.user_learning_selections
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS study_sessions_self_all ON public.study_sessions;
CREATE POLICY study_sessions_self_all ON public.study_sessions
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- review_logs is append-only (SELECT + INSERT only; no UPDATE/DELETE by learner)
ALTER TABLE public.review_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS review_logs_self_select ON public.review_logs;
CREATE POLICY review_logs_self_select ON public.review_logs
  FOR SELECT USING (user_id = auth.uid());
DROP POLICY IF EXISTS review_logs_self_insert ON public.review_logs;
CREATE POLICY review_logs_self_insert ON public.review_logs
  FOR INSERT WITH CHECK (user_id = auth.uid());

ALTER TABLE public.fsrs_card_states ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS fsrs_card_states_self_all ON public.fsrs_card_states;
CREATE POLICY fsrs_card_states_self_all ON public.fsrs_card_states
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE public.mastery_states ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS mastery_states_self_all ON public.mastery_states;
CREATE POLICY mastery_states_self_all ON public.mastery_states
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE public.daily_progress ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS daily_progress_self_all ON public.daily_progress;
CREATE POLICY daily_progress_self_all ON public.daily_progress
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE public.streak_states ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS streak_states_self_all ON public.streak_states;
CREATE POLICY streak_states_self_all ON public.streak_states
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- 2. Content Catalog Tables (INV-1: published-only read for learners)
-- Writes are restricted to service/secret key or offline content-pipeline CLI.
-- -----------------------------------------------------------------------------
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS media_assets_published_select ON public.media_assets;
CREATE POLICY media_assets_published_select ON public.media_assets
  FOR SELECT USING (
    review_status = 'published'
    AND (
      COALESCE(current_setting('app.content_mode', true), 'private') <> 'public'
      OR license_status IN ('licensed_public', 'original_public')
    )
  );

ALTER TABLE public.vocabulary_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS vocabulary_items_published_select ON public.vocabulary_items;
CREATE POLICY vocabulary_items_published_select ON public.vocabulary_items
  FOR SELECT USING (
    review_status = 'published'
    AND (
      COALESCE(current_setting('app.content_mode', true), 'private') <> 'public'
      OR license_status IN ('licensed_public', 'original_public')
    )
  );

ALTER TABLE public.vocabulary_glosses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS vocabulary_glosses_published_select ON public.vocabulary_glosses;
CREATE POLICY vocabulary_glosses_published_select ON public.vocabulary_glosses
  FOR SELECT USING (
    review_status = 'published'
    AND (
      COALESCE(current_setting('app.content_mode', true), 'private') <> 'public'
      OR license_status IN ('licensed_public', 'original_public')
    )
  );

ALTER TABLE public.sentence_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS sentence_items_published_select ON public.sentence_items;
CREATE POLICY sentence_items_published_select ON public.sentence_items
  FOR SELECT USING (
    review_status = 'published'
    AND (
      COALESCE(current_setting('app.content_mode', true), 'private') <> 'public'
      OR license_status IN ('licensed_public', 'original_public')
    )
  );

ALTER TABLE public.sentence_translations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS sentence_translations_published_select ON public.sentence_translations;
CREATE POLICY sentence_translations_published_select ON public.sentence_translations
  FOR SELECT USING (
    review_status = 'published'
    AND (
      COALESCE(current_setting('app.content_mode', true), 'private') <> 'public'
      OR license_status IN ('licensed_public', 'original_public')
    )
  );

-- Filter join tables through parent published/license visibility (INV-1, INV-4)
ALTER TABLE public.sentence_vocabulary_links ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS sentence_vocab_links_select ON public.sentence_vocabulary_links;
CREATE POLICY sentence_vocab_links_select ON public.sentence_vocabulary_links
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.sentence_items s
      WHERE s.id = sentence_id
        AND s.review_status = 'published'
        AND (
          COALESCE(current_setting('app.content_mode', true), 'private') <> 'public'
          OR s.license_status IN ('licensed_public', 'original_public')
        )
    )
    AND EXISTS (
      SELECT 1 FROM public.vocabulary_items v
      WHERE v.id = vocabulary_id
        AND v.review_status = 'published'
        AND (
          COALESCE(current_setting('app.content_mode', true), 'private') <> 'public'
          OR v.license_status IN ('licensed_public', 'original_public')
        )
    )
  );

ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS collections_published_select ON public.collections;
CREATE POLICY collections_published_select ON public.collections
  FOR SELECT USING (
    review_status = 'published'
    AND status = 'published'
    AND (
      COALESCE(current_setting('app.content_mode', true), 'private') <> 'public'
      OR license_status IN ('licensed_public', 'original_public')
    )
  );

ALTER TABLE public.collection_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS collection_items_select ON public.collection_items;
CREATE POLICY collection_items_select ON public.collection_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.collections c
      WHERE c.id = collection_id
        AND c.review_status = 'published'
        AND c.status = 'published'
        AND (
          COALESCE(current_setting('app.content_mode', true), 'private') <> 'public'
          OR c.license_status IN ('licensed_public', 'original_public')
        )
    )
  );
