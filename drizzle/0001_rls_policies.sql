-- =============================================================================
-- hanshroom — PostgreSQL Row-Level Security (RLS) Policies
-- Defense-in-depth enforcing INV-1 (published-only), INV-4 (private vs public),
-- and INV-8 (strict cross-user data isolation).
--
-- Note: For non-Supabase PostgreSQL test environments, ensure an auth.uid()
-- helper returns current_setting('app.current_user_id', true)::uuid.
-- =============================================================================

-- Ensure auth schema exists for pure Postgres compatibility if not Supabase
CREATE SCHEMA IF NOT EXISTS auth;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'auth' AND p.proname = 'uid'
  ) THEN
    CREATE FUNCTION auth.uid() RETURNS uuid AS $fn$
      SELECT NULLIF(current_setting('app.current_user_id', true), '')::uuid;
    $fn$ LANGUAGE sql STABLE;
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 1. User-Owned Tables (INV-8: strict user_id ownership)
-- -----------------------------------------------------------------------------
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS user_profiles_self_select ON user_profiles;
CREATE POLICY user_profiles_self_select ON user_profiles
  FOR SELECT USING (id = auth.uid());
DROP POLICY IF EXISTS user_profiles_self_insert ON user_profiles;
CREATE POLICY user_profiles_self_insert ON user_profiles
  FOR INSERT WITH CHECK (id = auth.uid());
DROP POLICY IF EXISTS user_profiles_self_update ON user_profiles;
CREATE POLICY user_profiles_self_update ON user_profiles
  FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());

ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS user_preferences_self_all ON user_preferences;
CREATE POLICY user_preferences_self_all ON user_preferences
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE user_learning_selections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS user_learning_selections_self_all ON user_learning_selections;
CREATE POLICY user_learning_selections_self_all ON user_learning_selections
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS study_sessions_self_all ON study_sessions;
CREATE POLICY study_sessions_self_all ON study_sessions
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- review_logs is append-only (SELECT + INSERT only; no UPDATE/DELETE by learner)
ALTER TABLE review_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS review_logs_self_select ON review_logs;
CREATE POLICY review_logs_self_select ON review_logs
  FOR SELECT USING (user_id = auth.uid());
DROP POLICY IF EXISTS review_logs_self_insert ON review_logs;
CREATE POLICY review_logs_self_insert ON review_logs
  FOR INSERT WITH CHECK (user_id = auth.uid());

ALTER TABLE fsrs_card_states ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS fsrs_card_states_self_all ON fsrs_card_states;
CREATE POLICY fsrs_card_states_self_all ON fsrs_card_states
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE mastery_states ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS mastery_states_self_all ON mastery_states;
CREATE POLICY mastery_states_self_all ON mastery_states
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE daily_progress ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS daily_progress_self_all ON daily_progress;
CREATE POLICY daily_progress_self_all ON daily_progress
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE streak_states ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS streak_states_self_all ON streak_states;
CREATE POLICY streak_states_self_all ON streak_states
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- 2. Content Catalog Tables (INV-1: published-only read for learners)
-- Writes are restricted to service role / offline tools/content-pipeline CLI.
-- -----------------------------------------------------------------------------
ALTER TABLE media_assets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS media_assets_published_select ON media_assets;
CREATE POLICY media_assets_published_select ON media_assets
  FOR SELECT USING (
    review_status = 'published'
    AND (
      COALESCE(current_setting('app.content_mode', true), 'private') <> 'public'
      OR license_status IN ('licensed_public', 'original_public')
    )
  );

ALTER TABLE vocabulary_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS vocabulary_items_published_select ON vocabulary_items;
CREATE POLICY vocabulary_items_published_select ON vocabulary_items
  FOR SELECT USING (
    review_status = 'published'
    AND (
      COALESCE(current_setting('app.content_mode', true), 'private') <> 'public'
      OR license_status IN ('licensed_public', 'original_public')
    )
  );

ALTER TABLE vocabulary_glosses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS vocabulary_glosses_published_select ON vocabulary_glosses;
CREATE POLICY vocabulary_glosses_published_select ON vocabulary_glosses
  FOR SELECT USING (
    review_status = 'published'
    AND (
      COALESCE(current_setting('app.content_mode', true), 'private') <> 'public'
      OR license_status IN ('licensed_public', 'original_public')
    )
  );

ALTER TABLE sentence_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS sentence_items_published_select ON sentence_items;
CREATE POLICY sentence_items_published_select ON sentence_items
  FOR SELECT USING (
    review_status = 'published'
    AND (
      COALESCE(current_setting('app.content_mode', true), 'private') <> 'public'
      OR license_status IN ('licensed_public', 'original_public')
    )
  );

ALTER TABLE sentence_translations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS sentence_translations_published_select ON sentence_translations;
CREATE POLICY sentence_translations_published_select ON sentence_translations
  FOR SELECT USING (
    review_status = 'published'
    AND (
      COALESCE(current_setting('app.content_mode', true), 'private') <> 'public'
      OR license_status IN ('licensed_public', 'original_public')
    )
  );

ALTER TABLE sentence_vocabulary_links ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS sentence_vocab_links_select ON sentence_vocabulary_links;
CREATE POLICY sentence_vocab_links_select ON sentence_vocabulary_links
  FOR SELECT USING (true);

ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS collections_published_select ON collections;
CREATE POLICY collections_published_select ON collections
  FOR SELECT USING (
    review_status = 'published'
    AND status = 'published'
    AND (
      COALESCE(current_setting('app.content_mode', true), 'private') <> 'public'
      OR license_status IN ('licensed_public', 'original_public')
    )
  );

ALTER TABLE collection_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS collection_items_select ON collection_items;
CREATE POLICY collection_items_select ON collection_items
  FOR SELECT USING (true);
