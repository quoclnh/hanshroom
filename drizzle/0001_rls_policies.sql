-- =============================================================================
-- hanshroom — PostgreSQL Row-Level Security (RLS) & Least-Privilege Grants
-- Defense-in-depth enforcing INV-1 (published-only), INV-4 (private vs public),
-- INV-6/INV-9 (server-projected ledgers read-only to clients), and
-- INV-8 (strict cross-user data isolation).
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
-- 0. Least-Privilege Table & Column Grants (Defense-in-Depth vs PostgREST)
-- Revoke Supabase default table-level grants (including TRUNCATE, which bypasses RLS)
-- and grant only minimal explicit permissions to `authenticated`.
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon';
    EXECUTE 'ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon';
  END IF;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'REVOKE ALL ON ALL TABLES IN SCHEMA public FROM authenticated';
    EXECUTE 'ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM authenticated';

    -- user_profiles: explicit column grants exclude `role` (prevents self-escalation)
    EXECUTE 'GRANT SELECT ON public.user_profiles TO authenticated';
    EXECUTE 'GRANT INSERT (id, display_name, ui_locale, theme, onboarding_completed) ON public.user_profiles TO authenticated';
    EXECUTE 'GRANT UPDATE (display_name, ui_locale, theme, onboarding_completed, updated_at) ON public.user_profiles TO authenticated';

    -- Editable learner-owned tables (RLS-scoped to user_id = auth.uid())
    EXECUTE 'GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_preferences, public.user_learning_selections, public.study_sessions TO authenticated';

    -- Append-only review log (no UPDATE / DELETE / TRUNCATE)
    EXECUTE 'GRANT SELECT, INSERT ON public.review_logs TO authenticated';

    -- Server-projected ledger tables: SELECT-only for clients (INV-6, INV-9, INV-10)
    -- Writes execute strictly via server API routes / Drizzle transaction
    EXECUTE 'GRANT SELECT ON public.fsrs_card_states, public.mastery_states, public.daily_progress, public.streak_states TO authenticated';

    -- Content catalog tables: SELECT-only for authenticated learners (INV-1, INV-4)
    EXECUTE 'GRANT SELECT ON public.media_assets, public.vocabulary_items, public.vocabulary_glosses, public.sentence_items, public.sentence_translations, public.sentence_vocabulary_links, public.collections, public.collection_items TO authenticated';
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 1. User-Owned Tables (INV-8: strict user_id ownership, TO authenticated)
-- -----------------------------------------------------------------------------
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS user_profiles_self_select ON public.user_profiles;
CREATE POLICY user_profiles_self_select ON public.user_profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()));
DROP POLICY IF EXISTS user_profiles_self_insert ON public.user_profiles;
CREATE POLICY user_profiles_self_insert ON public.user_profiles
  FOR INSERT TO authenticated
  WITH CHECK (id = (SELECT auth.uid()) AND role = 'learner');
DROP POLICY IF EXISTS user_profiles_self_update ON public.user_profiles;
CREATE POLICY user_profiles_self_update ON public.user_profiles
  FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS user_preferences_self_all ON public.user_preferences;
CREATE POLICY user_preferences_self_all ON public.user_preferences
  FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

ALTER TABLE public.user_learning_selections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS user_learning_selections_self_all ON public.user_learning_selections;
CREATE POLICY user_learning_selections_self_all ON public.user_learning_selections
  FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS study_sessions_self_all ON public.study_sessions;
CREATE POLICY study_sessions_self_all ON public.study_sessions
  FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

-- review_logs is append-only (SELECT + INSERT only; no UPDATE/DELETE by learner)
ALTER TABLE public.review_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS review_logs_self_select ON public.review_logs;
CREATE POLICY review_logs_self_select ON public.review_logs
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS review_logs_self_insert ON public.review_logs;
CREATE POLICY review_logs_self_insert ON public.review_logs
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND (
      session_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.study_sessions s
        WHERE s.id = session_id AND s.user_id = (SELECT auth.uid())
      )
    )
  );

-- Server-projected ledger tables: SELECT-only RLS policies for authenticated users
ALTER TABLE public.fsrs_card_states ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS fsrs_card_states_self_all ON public.fsrs_card_states;
DROP POLICY IF EXISTS fsrs_card_states_self_select ON public.fsrs_card_states;
CREATE POLICY fsrs_card_states_self_select ON public.fsrs_card_states
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

ALTER TABLE public.mastery_states ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS mastery_states_self_all ON public.mastery_states;
DROP POLICY IF EXISTS mastery_states_self_select ON public.mastery_states;
CREATE POLICY mastery_states_self_select ON public.mastery_states
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

ALTER TABLE public.daily_progress ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS daily_progress_self_all ON public.daily_progress;
DROP POLICY IF EXISTS daily_progress_self_select ON public.daily_progress;
CREATE POLICY daily_progress_self_select ON public.daily_progress
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

ALTER TABLE public.streak_states ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS streak_states_self_all ON public.streak_states;
DROP POLICY IF EXISTS streak_states_self_select ON public.streak_states;
CREATE POLICY streak_states_self_select ON public.streak_states
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- -----------------------------------------------------------------------------
-- 2. Content Catalog Tables (INV-1: published-only; INV-4: FAIL-CLOSED to public!)
-- Unset or invalid `app.content_mode` NEVER exposes `private_only` rows via PostgREST.
-- Server API routes (Drizzle) serve authenticated private dev learners cleanly.
-- -----------------------------------------------------------------------------
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS media_assets_published_select ON public.media_assets;
CREATE POLICY media_assets_published_select ON public.media_assets
  FOR SELECT TO authenticated
  USING (
    review_status = 'published'
    AND (
      license_status IN ('licensed_public', 'original_public')
      OR (SELECT current_setting('app.content_mode', true)) = 'private'
    )
  );

ALTER TABLE public.vocabulary_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS vocabulary_items_published_select ON public.vocabulary_items;
CREATE POLICY vocabulary_items_published_select ON public.vocabulary_items
  FOR SELECT TO authenticated
  USING (
    review_status = 'published'
    AND (
      license_status IN ('licensed_public', 'original_public')
      OR (SELECT current_setting('app.content_mode', true)) = 'private'
    )
  );

ALTER TABLE public.vocabulary_glosses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS vocabulary_glosses_published_select ON public.vocabulary_glosses;
CREATE POLICY vocabulary_glosses_published_select ON public.vocabulary_glosses
  FOR SELECT TO authenticated
  USING (
    review_status = 'published'
    AND (
      license_status IN ('licensed_public', 'original_public')
      OR (SELECT current_setting('app.content_mode', true)) = 'private'
    )
    AND EXISTS (
      SELECT 1 FROM public.vocabulary_items v
      WHERE v.id = vocabulary_id
        AND v.review_status = 'published'
        AND (
          v.license_status IN ('licensed_public', 'original_public')
          OR (SELECT current_setting('app.content_mode', true)) = 'private'
        )
    )
  );

ALTER TABLE public.sentence_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS sentence_items_published_select ON public.sentence_items;
CREATE POLICY sentence_items_published_select ON public.sentence_items
  FOR SELECT TO authenticated
  USING (
    review_status = 'published'
    AND (
      license_status IN ('licensed_public', 'original_public')
      OR (SELECT current_setting('app.content_mode', true)) = 'private'
    )
  );

ALTER TABLE public.sentence_translations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS sentence_translations_published_select ON public.sentence_translations;
CREATE POLICY sentence_translations_published_select ON public.sentence_translations
  FOR SELECT TO authenticated
  USING (
    review_status = 'published'
    AND (
      license_status IN ('licensed_public', 'original_public')
      OR (SELECT current_setting('app.content_mode', true)) = 'private'
    )
    AND EXISTS (
      SELECT 1 FROM public.sentence_items s
      WHERE s.id = sentence_id
        AND s.review_status = 'published'
        AND (
          s.license_status IN ('licensed_public', 'original_public')
          OR (SELECT current_setting('app.content_mode', true)) = 'private'
        )
    )
  );

-- Filter join tables through BOTH linked entities' publish + license visibility (INV-1, INV-4)
ALTER TABLE public.sentence_vocabulary_links ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS sentence_vocab_links_select ON public.sentence_vocabulary_links;
CREATE POLICY sentence_vocab_links_select ON public.sentence_vocabulary_links
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.sentence_items s
      WHERE s.id = sentence_id
        AND s.review_status = 'published'
        AND (
          s.license_status IN ('licensed_public', 'original_public')
          OR (SELECT current_setting('app.content_mode', true)) = 'private'
        )
    )
    AND EXISTS (
      SELECT 1 FROM public.vocabulary_items v
      WHERE v.id = vocabulary_id
        AND v.review_status = 'published'
        AND (
          v.license_status IN ('licensed_public', 'original_public')
          OR (SELECT current_setting('app.content_mode', true)) = 'private'
        )
    )
  );

ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS collections_published_select ON public.collections;
CREATE POLICY collections_published_select ON public.collections
  FOR SELECT TO authenticated
  USING (
    review_status = 'published'
    AND status = 'published'
    AND (
      license_status IN ('licensed_public', 'original_public')
      OR (SELECT current_setting('app.content_mode', true)) = 'private'
    )
  );

ALTER TABLE public.collection_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS collection_items_select ON public.collection_items;
CREATE POLICY collection_items_select ON public.collection_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.collections c
      WHERE c.id = collection_id
        AND c.review_status = 'published'
        AND c.status = 'published'
        AND (
          c.license_status IN ('licensed_public', 'original_public')
          OR (SELECT current_setting('app.content_mode', true)) = 'private'
        )
    )
    AND (
      (
        item_type = 'vocabulary'
        AND EXISTS (
          SELECT 1 FROM public.vocabulary_items v
          WHERE v.id = item_id
            AND v.review_status = 'published'
            AND (
              v.license_status IN ('licensed_public', 'original_public')
              OR (SELECT current_setting('app.content_mode', true)) = 'private'
            )
        )
      )
      OR (
        item_type = 'sentence'
        AND EXISTS (
          SELECT 1 FROM public.sentence_items s
          WHERE s.id = item_id
            AND s.review_status = 'published'
            AND (
              s.license_status IN ('licensed_public', 'original_public')
              OR (SELECT current_setting('app.content_mode', true)) = 'private'
            )
        )
      )
    )
  );
