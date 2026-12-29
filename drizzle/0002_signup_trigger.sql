-- =============================================================================
-- hanshroom — Signup Auto-Provisioning Trigger (Supabase auth.users)
-- Provisions public.user_profiles, public.user_preferences, and
-- public.streak_states on auth.users AFTER INSERT.
--
-- Ordering: Apply AFTER 0000_init_schema.sql and 0001_rls_policies.sql.
-- Pure Postgres compatibility: Trigger attachment is skipped if auth.users
-- does not exist.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_raw_name text;
  v_display_name text;
BEGIN
  -- Extract display_name only from JSON strings.
  -- Never read `role` from user-editable raw_user_meta_data; always defaults to 'learner'.
  v_raw_name := COALESCE(
    CASE
      WHEN jsonb_typeof(NEW.raw_user_meta_data -> 'display_name') = 'string'
        THEN NULLIF(btrim(NEW.raw_user_meta_data ->> 'display_name'), '')
    END,
    CASE
      WHEN jsonb_typeof(NEW.raw_user_meta_data -> 'full_name') = 'string'
        THEN NULLIF(btrim(NEW.raw_user_meta_data ->> 'full_name'), '')
    END,
    CASE
      WHEN jsonb_typeof(NEW.raw_user_meta_data -> 'name') = 'string'
        THEN NULLIF(btrim(NEW.raw_user_meta_data ->> 'name'), '')
    END,
    NULLIF(btrim(split_part(COALESCE(NEW.email, ''), '@', 1)), ''),
    'Learner'
  );

  v_display_name := COALESCE(NULLIF(btrim(left(v_raw_name, 80)), ''), 'Learner');

  -- 1. Profile first (FK target for user_preferences and streak_states)
  INSERT INTO public.user_profiles (id, display_name)
  VALUES (NEW.id, v_display_name)
  ON CONFLICT (id) DO NOTHING;

  -- 2. Default preferences (15m, balanced, UTC, '0.90')
  INSERT INTO public.user_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  -- 3. Default streak state (0 days, 1 credit, active)
  INSERT INTO public.streak_states (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Defense-in-depth: revoke direct execution from PUBLIC and Supabase API roles
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.handle_new_user() FROM anon';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.handle_new_user() FROM authenticated';
  END IF;
END $$;

-- Attach trigger only when Supabase-managed auth.users exists
DO $$
BEGIN
  IF to_regclass('auth.users') IS NOT NULL THEN
    DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW
      EXECUTE FUNCTION public.handle_new_user();
  END IF;
END $$;
