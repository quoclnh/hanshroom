---
title: "hanshroom — Architecture Spine"
artifact: arch-spine
status: proposed-for-approval
created: "2026-12-30"
updated: "2026-12-30"
initiative: initiative-hanshroom
working_name: true
---

# hanshroom — Architecture Spine

> High-level system architecture, module boundaries, PostgreSQL data ownership, API seams, security/privacy rules, future offline sync contract, and testing strategy. Preserves `INV-1`–`INV-12` as hard constraints.

## 1. Architectural Style & Topology

- **Modular Monolith** in a single TypeScript monorepo (`hanshroom`), with strict separation between:
  1. **Learner Web App (`apps/web` or root Next.js app):** Responsive installable PWA serving learners (EN/VI).
  2. **Content Ingestion & Editorial CLI (`tools/content-pipeline`):** Isolated offline script/CLI pipeline for importing *當代中文課程*-aligned vocab, running offline AI sentence generation, checking schema/provenance, and promoting `draft → reviewed → published` (`INV-5`). **Never imported by learner request handlers.**
  3. **Shared Domain Packages (or `src/modules/*`):** Pure, framework-agnostic TypeScript modules (`fsrs`, `mastery`, `content-schema`, `i18n-types`) easily unit-tested with Vitest.

```mermaid
flowchart TB
    subgraph Client["Browser / Installable PWA"]
        UI["React UI (EN/VI, zh-Hant-TW)\n6-Section IA + Study/Review Runners"]
        SW["PWA Manifest\n(Phase 5: Outbox + Audio Cache)"]
    end

    subgraph Server["Modular Monolith (Next.js App Router)"]
        API["Route Handlers / Server Actions\n(Zod validated, Auth guarded)"]
        AuthMod["auth module\n(AuthProvider adapter)"]
        ContentMod["content module\n(read-only, published + env license guard)"]
        LearningMod["learning module\n(selections, Study Mode)"]
        PracticeMod["practice module\n(exercise gen, deterministic grader)"]
        FsrsMod["fsrs module\n(ts-fsrs wrapper)"]
        MasteryMod["mastery module\n(4D independent projector)"]
        ProgressMod["progress module\n(Learning Rings, Flexible Streaks, DailyPlan)"]
    end

    subgraph Infra["Managed Infrastructure (Low-Lock-In)"]
        AuthSvc["Managed Auth (Supabase Auth)"]
        PG["PostgreSQL (Drizzle SQL migrations)"]
        StorePriv["Object Storage: private-audio\n(private_only assets, signed URLs)"]
        StorePub["Object Storage: public-audio\n(licensed/original_public assets)"]
    end

    subgraph Offline["Isolated Offline Pipeline (Phase 1 CLI)"]
        Ingest["tools/content-pipeline\n(Import → AI Draft → Human Review → Publish)"]
    end

    UI --> API
    API --> AuthMod --> AuthSvc
    API --> ContentMod --> PG
    ContentMod --> StorePriv
    ContentMod --> StorePub
    API --> LearningMod --> PG
    API --> PracticeMod --> PG
    PracticeMod --> FsrsMod --> PG
    PracticeMod --> MasteryMod --> PG
    PracticeMod --> ProgressMod --> PG
    Ingest -->|"Secret Key / Direct SQL\n(never exposed to client)"| PG
    Ingest --> StorePriv
    Ingest --> StorePub
```

## 2. Database Design & Entity Ownership (PostgreSQL)

All tables use UUID primary keys, `created_at` / `updated_at` (`timestamptz`), and explicit `user_id` ownership on every learner record (`INV-8`).

### 2.1 Content Governance Domain (`E02` — Read-Only to Learner App)

Every content table carries the mandatory governance columns (`INV-2`, `INV-3`):
- `source_attribution` (`text NOT NULL`)
- `source_type` (`enum: textbook | ai_generated | original | licensed`)
- `license_status` (`enum: private_only | licensed_public | original_public`)
- `review_status` (`enum: draft | reviewed | published | deprecated`)
- `reviewed_by` (`text NULL`), `reviewed_at` (`timestamptz NULL`)

Core tables:
- **`media_assets`**: `id`, `kind` (`audio_vocab` | `audio_sentence`), `storage_bucket` (`private` | `public`), `storage_key`, `mime_type`, `duration_ms`, `speaker_label`, + **independent** governance columns (`INV-3`).
- **`vocabulary_items`**: `id`, `traditional` (`text`), `simplified` (`text NULL`), `pinyin` (`text`), `part_of_speech`, `hsk_tocfl_level`, `textbook_ref` (e.g., `CCC-B1-L01`), `character_breakdown_json`, `audio_asset_id` (`FK -> media_assets`), + governance columns.
- **`vocabulary_glosses`**: `id`, `vocabulary_id` (`FK`), `locale` (`en` | `vi`), `meaning`, `sino_vietnamese` (`text NULL`), `explanation` (`text NULL`), + **independent** governance columns (`INV-3`).
- **`sentence_items`**: `id`, `traditional`, `pinyin`, `difficulty_level`, `topic`, `grammar_tags` (`text[]`), `audio_asset_id` (`FK -> media_assets`), + governance columns.
- **`sentence_translations`**: `id`, `sentence_id` (`FK`), `locale` (`en` | `vi`), `translation`, + **independent** governance columns.
- **`sentence_vocabulary_links`**: `sentence_id`, `vocabulary_id`, `is_target` (`boolean`), `token_span` (`jsonb NULL` — supports cloze & sentence reconstruction).
- **`collections`**: `id`, `slug`, `category` (`textbook` | `topic` | `level` | `explorer`), `title_en`, `title_vi`, `description_en`, `description_vi`, `sort_order`, `status` (`draft` | `published` | `archived`), + governance columns.
- **`collection_items`**: `collection_id`, `item_type` (`vocabulary` | `sentence`), `item_id`, `sort_order`.

**Hard Query Guard (`INV-1`, `INV-4`):**
- All learner-facing queries go through a single repository layer (`src/modules/content/queries.ts`) that **always** appends:
  - `WHERE review_status = 'published'`
  - AND if `APP_CONTENT_MODE === 'public'`: `AND license_status IN ('licensed_public', 'original_public')`
- Backed by PostgreSQL **Row-Level Security (RLS)** as defense-in-depth so even an accidental direct query cannot leak `draft` or `private_only` rows.

### 2.2 Learner Identity & Preferences Domain (`E01`)
- **`user_profiles`**: `id` (= auth `user_id`), `display_name`, `ui_locale` (`en` | `vi`, default `en`), `theme` (`light` | `dark` | `system`), `role` (`learner` | `curator`).
- **`user_preferences`**: `user_id` (`PK/FK`), `daily_time_minutes` (`5..60`), `learning_focus` (`balanced` | `vocabulary` | `reading_sentence` | `listening`), `show_pinyin_default` (`bool`), `show_secondary_locale` (`bool`), `timezone` (`text`, IANA TZ for accurate daily rings/streaks).

### 2.3 Learner Selection & Study Domain (`E03`)
- **`user_learning_selections`**: `id`, `user_id`, `item_type` (`vocabulary` | `sentence`), `item_id`, `source_collection_id` (`NULL` ok), `status` (`selected` | `studying` | `paused` | `archived`), `UNIQUE (user_id, item_type, item_id)`.

### 2.4 Practice, FSRS & Independent Mastery Domain (`E04`, `E05`)

**Crucial invariant (`INV-6`):** `review_logs` is the **immutable append-only source of truth**; `fsrs_card_states` and `mastery_states` are **separate projections** maintained independently.

- **`review_logs`** *(append-only, immutable)*:
  - `id` (client-generated UUID v7/v4 for future idempotent offline sync!), `user_id`, `item_type`, `item_id`, `session_id`, `exercise_type` (`study_view` | `recognition` | `recall` | `context` | `controlled_cloze` | `controlled_reorder` | `self_graded_recall`), `is_correct` (`bool NULL`), `fsrs_rating` (`1..4 NULL`: Again/Hard/Good/Easy), `response_ms` (`int`), `client_created_at` (`timestamptz`), `server_received_at` (`timestamptz`), `metadata_json` (`jsonb` — stores non-PII grading details).
- **`fsrs_card_states`** *(scheduling ONLY — answers "when to review next")*:
  - `user_id`, `item_type`, `item_id`, `PRIMARY KEY (user_id, item_type, item_id)`
  - `state` (`new` | `learning` | `review` | `relearning`), `due_at` (`timestamptz`), `stability` (`double`), `difficulty` (`double`), `elapsed_days`, `scheduled_days`, `reps`, `lapses`, `last_review_at` (`timestamptz`), `fsrs_version` (`text`).
- **`mastery_states`** *(ability ONLY — answers "what can the learner do")*:
  - `user_id`, `item_type`, `item_id`, `PRIMARY KEY (user_id, item_type, item_id)`
  - `recognition_score` (`0..100`), `recall_score` (`0..100`), `context_score` (`0..100`), `controlled_production_score` (`0..100`), `self_graded_recall_count` (`int`), `self_graded_recall_successes` (`int`), `overall_stage` (`unseen` | `encountered` | `emerging` | `reliable` | `mastered`), `production_scope_note` (`controlled_only` — enforces `INV-7`), `last_evidence_at`, `downgrade_count`.
- **`study_sessions`**: `id`, `user_id`, `mode` (`study` | `review` | `practice`), `started_at`, `ended_at`, `active_duration_ms` (idle-capped for **OKR-4**), `target_minutes`.
- **`daily_progress`**: `user_id`, `local_date` (`date`), `PRIMARY KEY (user_id, local_date)`, `learn_count`, `learn_target`, `practice_count`, `practice_target`, `remember_success_count`, `remember_attempt_count`, `remember_target`, `active_duration_ms`, `is_rest_day` (`bool`).
- **`streak_states`**: `user_id` (`PK`), `current_streak_days`, `longest_streak_days`, `last_qualifying_date`, `weekly_active_days`, `recovery_credits_remaining`, `status` (`active` | `rest_day` | `recovering` | `reset`).

### 2.5 Minimal Future Seams (NO Overengineering in Phase 1)
- Do **not** create `xp_ledger`, `keys_wallet`, `social_groups`, or `ai_conversations` tables in Phase 1.
- The append-only `review_logs` (with client-generated UUID + `client_created_at`) and modular domain folders cleanly accommodate Phase 2–5 tables later with additive migrations only.

## 3. API & Integration Boundaries

All endpoints live under `/api/v1/*` (or co-located Server Actions calling the same `src/modules/*` service functions), authenticated by default (except health/auth routes) and validated with **Zod**.

| Boundary | Key Endpoints | Contract Notes |
|---|---|---|
| **Auth / Profile** | `GET/PATCH /api/v1/me/profile`, `GET/PATCH /api/v1/me/preferences` | Validates `ui_locale` (`en`/`vi`), `daily_time_minutes` (`5..60`), `timezone`. |
| **Content Catalog (Read-Only)** | `GET /api/v1/collections`, `GET /api/v1/collections/:id`, `GET /api/v1/items/:type/:id` | Enforces `INV-1` + `INV-4`; returns signed short-lived URLs for `private_only` audio in private mode. |
| **My Learning** | `GET /api/v1/learning/selections`, `POST /api/v1/learning/selections`, `PATCH /api/v1/learning/selections/:id` | Scoped to authenticated `user_id` (`INV-8`). |
| **Study & Practice** | `POST /api/v1/sessions`, `GET /api/v1/practice/queue`, `POST /api/v1/practice/reviews` | `POST /reviews` accepts idempotent `event_id` (UUID), validates ownership, appends `review_logs`, updates `fsrs_card_states`, `mastery_states`, `daily_progress`, `streak_states` inside one DB transaction. |
| **Progress & Dashboard** | `GET /api/v1/dashboard/today`, `GET /api/v1/progress/summary` | Returns Learning Rings, Flexible Streak, `due` count, 4D mastery breakdown (with honest `controlled_only` label). |
| **Data Export (`OQ-12`)** | `GET /api/v1/me/export` *(minimal JSON download)* | Lets personal-first user export their `ReviewLog`, `FsrsCardState`, `MasteryState`, and selections cleanly. |

## 4. Security, Privacy & Licensing Boundaries

- **Authentication & Authorization:** Managed Auth (Supabase Auth); server always derives `user_id` from verified session token (never trusts client-sent `user_id`). Every user-owned table has Postgres **RLS** (`auth.uid() = user_id`) as defense-in-depth alongside server checks (`INV-8`).
- **Role separation:** `curator` / pipeline elevated key is restricted to offline CLI (`tools/content-pipeline`) and never bundled in client env vars (`SUPABASE_SECRET_KEY` server/CLI only; replaces legacy `SUPABASE_SERVICE_ROLE_KEY`). Browser/client uses `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`), enforcing RLS.
- **Audio licensing isolation:** `private_only` audio lives in a **private bucket** requiring authenticated short-lived signed URLs; `public` mode refuses to sign or expose `private_only` buckets (`INV-4`).
- **Privacy:** Collect only minimal account data (email/ID, locale, learning preferences, learning events). No third-party ad trackers. Account deletion cascades user-owned rows cleanly.
- **Input safety:** Zod validation on every request, parameterized Drizzle queries (zero raw string SQL), strict CSP headers, rate limiting on auth/review endpoints before public launch.
- **Secrets management:** `.env.local` (gitignored) + `.env.example` committed with placeholders only; no textbook audio or copyrighted datasets committed to public git repos.

## 5. Future Offline Sync & Conflict-Resolution Contract (`E14` — Documented Now, Built Later)

Phase 1 is **online-first**, but two low-cost design choices keep `E14` clean:
1. **Client-generated UUID `event_id` + `client_created_at`** on `POST /api/v1/practice/reviews` ensures idempotent retries and future outbox deduplication.
2. **Event-sourced `review_logs`:** When offline review ships in Phase 5, conflicts resolve deterministically:
   - `review_logs`: **union / deduplicate by `event_id`** (never overwrite or drop offline reviews).
   - `fsrs_card_states` & `mastery_states`: **deterministic replay** ordered by `(client_created_at, event_id)` if out-of-order events arrive.
   - `user_preferences` / `user_learning_selections`: **last-write-wins (LWW)** by `updated_at` timestamp (with soft-delete flag for selections).
   - Audio caching: Cache Storage only for `public`-authorized or explicitly opted-in personal device assets, respecting user storage quota.

## 6. Testing & Verification Strategy

- **Unit tests (Vitest):**
  - `fsrs` module: deterministic interval transitions for `Again/Hard/Good/Easy`, lapse handling, due calculation.
  - `mastery` module: 4-dimension updates, separation from FSRS (`INV-6`), downward adjustment on failure, `controlled_only` label enforcement (`INV-7`).
  - `progress` module: `Remember` ring ignores failed recall (`INV-9`); `rest_day` preserves streak (`INV-10`); timezone day-boundary correctness.
  - `content-pipeline` validator: rejects missing provenance/license fields (`INV-2`), blocks unreviewed AI sentences from `published` (`INV-5`).
- **Integration tests (Vitest + Test Postgres):**
  - Content query guard: `draft`/`reviewed`/`deprecated` never returned (`INV-1`); `public` mode excludes `private_only` (`INV-4`).
  - Authorization/RLS: User A cannot read or mutate User B's `ReviewLog`, `FsrsCardState`, `MasteryState`, or selections (`INV-8`).
  - Idempotent review submission: posting duplicate `event_id` does not double-increment rings or reps.
- **E2E tests (Playwright):**
  - Full vertical slice (`UJ-1` → `UJ-2` → `UJ-3` → `UJ-4`): sign up, switch `EN ↔ VI` (check Vietnamese text overflow), browse collection, Study Mode, Practice/Review Mode (recognition, recall, context, cloze, sentence reconstruction), verify `Home` rings & `due` count update across reload.
  - Mobile (`390×844`) + Desktop (`1280×800`) viewports, Lighthouse PWA installability check (`OKR-6`).

## 7. Contract Index

| Contract | Producer | Consumer | Key File / Location |
|---|---|---|---|
| Content Governance & Publish Guard | `E02` | `E03`, `E04`, `E14` | `src/modules/content/queries.ts` (to be built) |
| Review Event & Idempotent Ingestion | `E04` | `E05`, `E14` | `POST /api/v1/practice/reviews` + `ReviewLog` schema |
| FSRS ↔ Mastery Independence | `E04`, `E05` | `E06`, `E07`, `E10` | `adrs/ADR-002-fsrs-mastery-separation.md` |
| Auth Adapter | `E01` | All protected routes | `src/modules/auth/provider.ts` (to be built) |
| i18n Message Catalog (`en`/`vi`) | `E01` | All UI modules | `messages/en.json`, `messages/vi.json` (to be built) |
| Visual Tokens & Accessibility Floor | UX System | All UI modules | [DESIGN.md](file:///c:/Users/Khanh/Repositories/hanshroom/_bmad-output/initiative-hanshroom/DESIGN.md) |
