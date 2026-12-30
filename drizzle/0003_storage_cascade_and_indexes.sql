-- =============================================================================
-- hanshroom — Storage Bucket Isolation, User Deletion Cascade & Reverse Index
--
-- Ordering: Apply AFTER 0000_init_schema.sql, 0001_rls_policies.sql, and
-- 0002_signup_trigger.sql.
-- Pure Postgres compatibility: storage.* and auth.users blocks are guarded.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Missing Reverse Index on sentence_vocabulary_links(vocabulary_id) (OKR-6)
-- Speeds up reverse vocab->sentence lookups and vocabulary_items deletes.
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS sentence_vocab_links_vocab_idx
  ON public.sentence_vocabulary_links (vocabulary_id);

-- -----------------------------------------------------------------------------
-- 2. Account Deletion Cascade Trigger (auth.users -> public.user_profiles)
-- Preserves vendor-isolated schema (no hard FK to auth.users) while ensuring
-- deleting a user in Supabase Auth cascades cleanly to all user-owned data.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_user_deleted()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  DELETE FROM public.user_profiles WHERE id = OLD.id;
  RETURN OLD;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_user_deleted() FROM PUBLIC;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.handle_user_deleted() FROM anon';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.handle_user_deleted() FROM authenticated';
  END IF;
END $$;

DO $$
BEGIN
  IF to_regclass('auth.users') IS NOT NULL THEN
    DROP TRIGGER IF EXISTS on_auth_user_deleted ON auth.users;
    CREATE TRIGGER on_auth_user_deleted
      AFTER DELETE ON auth.users
      FOR EACH ROW
      EXECUTE FUNCTION public.handle_user_deleted();
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 3. Supabase Storage Bucket Isolation (INV-3, INV-4)
-- `private-audio`: private bucket, fail-closed (no anon read; authenticated
--   only when app.content_mode = 'private' or via server-signed short-TTL URL).
-- `public-audio`: public bucket, read-only for authorized public assets.
-- Writes/deletes are restricted to server secret key / offline content pipeline.
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF to_regclass('storage.buckets') IS NOT NULL THEN
    INSERT INTO storage.buckets (id, name, public)
    VALUES ('private-audio', 'private-audio', false)
    ON CONFLICT (id) DO UPDATE SET public = false;

    INSERT INTO storage.buckets (id, name, public)
    VALUES ('public-audio', 'public-audio', true)
    ON CONFLICT (id) DO NOTHING;
  END IF;
END $$;

DO $$
BEGIN
  IF to_regclass('storage.objects') IS NOT NULL THEN
    -- `public-audio` must ONLY receive promoted published + licensed_public/original_public
    -- assets from tools/content-pipeline (never drafts or private_only textbook audio).
    DROP POLICY IF EXISTS hanshroom_public_audio_read ON storage.objects;
    CREATE POLICY hanshroom_public_audio_read ON storage.objects
      FOR SELECT TO authenticated
      USING (
        bucket_id = 'public-audio'
        AND EXISTS (
          SELECT 1 FROM public.media_assets m
          WHERE m.storage_bucket = 'public'
            AND m.storage_key = name
            AND m.review_status = 'published'
            AND m.license_status IN ('licensed_public', 'original_public')
        )
      );

    -- `private-audio`: fail-closed AND requires published row in media_assets (INV-1, INV-4)
    DROP POLICY IF EXISTS hanshroom_private_audio_read ON storage.objects;
    CREATE POLICY hanshroom_private_audio_read ON storage.objects
      FOR SELECT TO authenticated
      USING (
        bucket_id = 'private-audio'
        AND (SELECT current_setting('app.content_mode', true)) = 'private'
        AND EXISTS (
          SELECT 1 FROM public.media_assets m
          WHERE m.storage_bucket = 'private'
            AND m.storage_key = name
            AND m.review_status = 'published'
        )
      );
  END IF;
END $$;
