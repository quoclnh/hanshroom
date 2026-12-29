---
title: "hanshroom — Phase 1 (P0) Epic Inception & Implementation-Ready Stories"
status: ready-for-approval
created: "2026-12-30"
updated: "2026-12-30"
initiative: initiative-hanshroom
scope: "E01–E05 (Phase 1 P0 only; E06–E16 remain at Initiative/Epic level)"
---

# Phase 1 (P0) — Epic Inception & Implementable Stories

> Every story below is vertical-slice-friendly, cites its owning `CAP-N`, `OKR-N`, `INV-N`, and atomic EARS `E0X-REQ-xx` requirements, and specifies concrete acceptance criteria + test verification so autonomous coding agents (`bmad-agent-dev`) can pick them up directly after approval.
> **Implementation gate:** Do not start coding until the user approves the consolidated package.

---

## E01: Identity, Preferences & I18n PWA Shell

**Atomic EARS Requirements:**
- **E01-REQ-01:** The system shall authenticate users through the `AuthProvider` adapter (Supabase Auth) and derive `user_id` exclusively from verified server session tokens.
- **E01-REQ-02:** Every protected API endpoint and DB query for user-owned tables shall enforce `user_id` scoping via both server authorization and PostgreSQL RLS (`INV-8`).
- **E01-REQ-03:** The UI shall load all user-facing strings from typed `en` and `vi` message catalogs (`next-intl`), persisting `ui_locale` to `user_profiles`.
- **E01-REQ-04:** The shell shall render the stable 6-section IA (`Home`, `Discover`, `My Learning`, `Practice`, `Progress`, `Settings`) responsively on mobile (`< 768px`) and desktop (`>= 1024px`) with semantic tokens from `DESIGN.md`.
- **E01-REQ-05:** The app shall expose a valid Web App Manifest (`display: standalone`, icons, theme color) and display a calm offline indicator banner when `navigator.onLine === false`.
- **E01-REQ-06:** Onboarding shall capture `ui_locale`, `daily_time_minutes` (`5|10|15|20|30|45|60`), `learning_focus`, and browser IANA `timezone`, allowing updates anytime in `Settings`.
- **E01-REQ-07:** The system shall provide a `GET /api/v1/me/export` endpoint returning a learner's own `user_preferences`, `user_learning_selections`, `review_logs`, `fsrs_card_states`, and `mastery_states` as JSON (`OQ-12`).

### Story E01-S01: Project Scaffold, DB Schema Tooling & Auth Adapter
- **Covers:** `E01-REQ-01`, `E01-REQ-02`, `CAP-1`, `INV-8`
- **Acceptance Criteria:**
  - Next.js App Router + TypeScript + pnpm + Tailwind CSS + Drizzle ORM configured with `.env.example` (no secrets committed).
  - `user_profiles` and `user_preferences` Drizzle migrations + RLS policies applied.
  - `AuthProvider` interface wraps Supabase Auth sign-up, sign-in, sign-out, and server session retrieval.
  - Unauthenticated requests to `/api/v1/me/*` return `401`.
- **Verification:** Vitest unit test for `AuthProvider` mock; integration test confirming User A cannot read/write User B's `user_preferences`.

### Story E01-S02: EN/VI i18n, Theme Tokens & 6-Section Responsive PWA Shell
- **Covers:** `E01-REQ-03`, `E01-REQ-04`, `E01-REQ-05`, `CAP-2`, `OKR-6`
- **Acceptance Criteria:**
  - `DESIGN.md` tokens implemented as CSS variables (light warm-paper default + dark mode).
  - `next-intl` catalogs `messages/en.json` and `messages/vi.json` wired with zero hardcoded nav/UI copy.
  - 6-section IA routes exist (`/`, `/discover`, `/learning`, `/practice`, `/progress`, `/settings`) with deferred placeholders clearly labeled via `DeferredBadge`.
  - Valid `manifest.webmanifest`, safe-area padding, `lang="zh-Hant-TW"` font stack ready, and calm offline banner.
- **Verification:** Playwright tests at `390×844` and `1280×800` checking EN & VI rendering (no truncation/overflow on Vietnamese labels) + Lighthouse PWA installability check.

### Story E01-S03: Onboarding Flow, Settings & JSON Data Export
- **Covers:** `E01-REQ-06`, `E01-REQ-07`, `CAP-1`, `CAP-2`, `OKR-4`
- **Acceptance Criteria:**
  - New user is routed to `/onboarding` to pick `EN`/`VI`, daily time budget (`5–60 min`), and learning focus; persisted to `user_preferences`.
  - `Settings` lets user update locale, daily time, focus, Pinyin default, theme, and sign out.
  - `GET /api/v1/me/export` downloads authenticated user's JSON backup cleanly (excludes other users).
- **Verification:** Playwright E2E test completing onboarding, switching `EN → VI`, reloading, verifying persistence; Vitest integration test for export scoping.

---

## E02: Content Governance & Authoring Pipeline

**Atomic EARS Requirements:**
- **E02-REQ-01:** Every content table (`media_assets`, `vocabulary_items`, `vocabulary_glosses`, `sentence_items`, `sentence_translations`, `collections`) shall enforce non-null `source_attribution`, `source_type`, `license_status`, and `review_status` (`INV-2`, `INV-3`).
- **E02-REQ-02:** Learner-facing content queries shall return **only** rows with `review_status = 'published'`, backed by Postgres RLS (`INV-1`).
- **E02-REQ-03:** WHEN `APP_CONTENT_MODE = 'public'`, THEN learner-facing queries and audio URL signing shall exclude all rows/assets with `license_status = 'private_only'` (`INV-4`).
- **E02-REQ-04:** The offline CLI (`tools/content-pipeline`) shall validate input payloads with Zod, reject missing provenance/license metadata, and prevent `ai_generated` items from jumping directly to `published` without an explicit human `reviewed` step (`INV-5`).
- **E02-REQ-05:** Audio asset URLs for `private_only` buckets shall be short-lived signed URLs issued only to authenticated users in non-public mode.

### Story E02-S01: Content Governance Schema, RLS & Read-Only Query Layer
- **Covers:** `E02-REQ-01`, `E02-REQ-02`, `E02-REQ-03`, `CAP-3`, `OKR-3`, `INV-1`–`INV-4`
- **Acceptance Criteria:**
  - Drizzle migrations create all content & linking tables (`media_assets`, `vocabulary_items`, `vocabulary_glosses`, `sentence_items`, `sentence_translations`, `sentence_vocabulary_links`, `collections`, `collection_items`).
  - `src/modules/content/queries.ts` enforces `published` + `APP_CONTENT_MODE` filter on every method.
  - Postgres RLS policies enforce read-only learner access and block `draft`/`reviewed`/`deprecated`.
- **Verification:** Vitest + Postgres integration tests proving `draft`/`deprecated` never leak and `public` mode excludes `private_only`.

### Story E02-S02: Offline Content-Ingestion CLI & Human Review Gate
- **Covers:** `E02-REQ-04`, `CAP-3`, `CAP-4`, `INV-5`, `INV-12`
- **Acceptance Criteria:**
  - `tools/content-pipeline` supports `validate`, `import`, `review --approve`, and `publish` commands via Zod schemas.
  - Refuses to publish any `ai_generated` sentence lacking `reviewed_by` / `reviewed_at`.
  - Ships a small **original/placeholder synthetic test seed** in repo for CI tests + documented private-seed format for *當代中文課程* (kept out of public git if copyrighted).
- **Verification:** Vitest unit tests verifying invalid provenance rejection and blocked unreviewed AI promotion.

### Story E02-S03: Private/Public Audio Asset Resolver
- **Covers:** `E02-REQ-05`, `CAP-4`, `INV-3`, `INV-4`
- **Acceptance Criteria:**
  - Storage adapter maps `media_assets` to `private` (signed URL, e.g., 15 min TTL) or `public` bucket URLs.
  - Returns `null` (graceful unavailable state) if audio is missing or disallowed in current `APP_CONTENT_MODE`.
- **Verification:** Vitest unit tests for private vs. public mode URL resolution.

---

## E03: Curated Discovery & Study Mode

**Atomic EARS Requirements:**
- **E03-REQ-01:** `Discover` shall list published predefined collections grouped by category (`textbook`, `topic`, `level`) with localized `en`/`vi` titles and item counts.
- **E03-REQ-02:** Learners shall be able to add/remove collections or individual published vocabulary/sentence items to `My Learning` (`user_learning_selections`).
- **E03-REQ-03:** `My Learning` shall filter selected/studied predefined items by type (`Vocabulary` | `Sentences`) and status, displaying mastery stage & next review status.
- **E03-REQ-04:** Study Mode shall display Traditional Chinese (`lang="zh-Hant-TW"`), Pinyin toggle, active locale meaning (plus optional secondary locale & Sino-Vietnamese), audio playback (`AudioPlayButton`), and linked published example sentences.
- **E03-REQ-05:** Completing a Study card shall emit an idempotent `study_view` event to `review_logs` (`E04` contract) and initialize selection status to `studying`.

### Story E03-S01: Discover Collections & Collection Detail
- **Covers:** `E03-REQ-01`, `E03-REQ-02`, `CAP-5`
- **Acceptance Criteria:**
  - `GET /api/v1/collections` and `GET /api/v1/collections/:id` return only published collections/items.
  - `/discover` includes a clean placeholder section for **Chinese Explorer (Phase 3)**.
  - Clicking "Add to My Learning" persists `user_learning_selections` scoped to `user_id`.
- **Verification:** Integration test for selection uniqueness & user scoping; Playwright flow browsing and adding a collection.

### Story E03-S02: My Learning View & Focused Study Mode
- **Covers:** `E03-REQ-03`, `E03-REQ-04`, `E03-REQ-05`, `CAP-5`, `OKR-6`
- **Acceptance Criteria:**
  - `/learning` lists selected/studied vocab & sentences with filters.
  - `/study/:collectionId` renders distraction-free `VocabCard`, Pinyin toggle, `AudioPlayButton` (with graceful missing-audio state & `0.8x` slow toggle), and linked example sentences.
  - Clicking `Next / Mark Studied` logs `study_view` idempotently.
- **Verification:** Playwright E2E walking through 3 study cards on mobile & desktop, testing Pinyin toggle and audio fallback state.

---

## E04: FSRS Spaced Repetition & Active Practice

**Atomic EARS Requirements:**
- **E04-REQ-01:** `POST /api/v1/practice/reviews` shall accept a client-generated UUID `event_id` and persist an immutable row in `review_logs` idempotently (`duplicate event_id` returns existing result without double-updating state).
- **E04-REQ-02:** `fsrs_card_states` shall be computed exclusively by the `ts-fsrs` wrapper module (`target_retention` default `0.90`, `OQ-4`) and stored separately from `mastery_states` (`INV-6`).
- **E04-REQ-03:** `GET /api/v1/practice/queue` shall return items due now (`due_at <= now`) plus newly studied items ready for first practice, powering the numeric `DueBadge` on `Home` and `Practice`.
- **E04-REQ-04:** The Practice Runner shall deterministically generate and auto-grade 4 exercise modes: `recognition`, `recall`, `context`, and **controlled production** (`controlled_cloze`, `controlled_reorder`), plus optional separately tagged `self_graded_recall`.
- **E04-REQ-05:** Controlled production exercises shall never be labeled or recorded as open-ended production mastery (`INV-7`).

### Story E04-S01: Append-Only `ReviewLog` & `ts-fsrs` Scheduling Engine
- **Covers:** `E04-REQ-01`, `E04-REQ-02`, `E04-REQ-03`, `CAP-6`, `OKR-1`, `INV-6`
- **Acceptance Criteria:**
  - Drizzle migrations create `review_logs`, `fsrs_card_states`, and `study_sessions`.
  - Pure `src/modules/fsrs/` wrapper exposes `scheduleNext(cardState, rating, now)` using `ts-fsrs`.
  - Duplicate `event_id` submission is a safe no-op returning `200`.
- **Verification:** Comprehensive Vitest unit tests covering `new → learning → review → relearning` transitions, lapse intervals, and idempotency integration tests.

### Story E04-S02: Deterministic Exercise Generators & Graders
- **Covers:** `E04-REQ-04`, `E04-REQ-05`, `CAP-7`, `INV-7`
- **Acceptance Criteria:**
  - Pure generators/graders in `src/modules/practice/` handle:
    - `recognition` (Hanzi → 4 meaning distractors)
    - `recall` (Meaning → Hanzi/Pinyin + optional `self_graded_recall` flag)
    - `context` (Example sentence → contextual meaning)
    - `controlled_cloze` (Sentence with target blank → auto-graded)
    - `controlled_reorder` (Scrambled sentence tokens → auto-graded)
  - Rejects any payload trying to classify controlled exercises as open-ended production.
- **Verification:** Vitest unit tests covering correct, incorrect, edge-case punctuation/token ordering, and `self_graded_recall` separation.

### Story E04-S03: Practice Hub, Due Badge & Focused Review Runner UI
- **Covers:** `E04-REQ-03`, `E04-REQ-04`, `E04-REQ-05`, `CAP-6`, `CAP-7`, `OKR-1`
- **Acceptance Criteria:**
  - `/practice` displays due/overdue counts and starts `/practice/session`.
  - Runner supports keyboard shortcuts (`Space`/Enter, `1–4` FSRS rating, `R` audio), calm immediate feedback, next-interval preview, and session summary.
  - Persistent `DueBadge` updates after session completion.
- **Verification:** Playwright E2E completing a mixed 5-item session (recognition, recall, context, cloze, reorder) and verifying `due` count drops accurately.

---

## E05: Multidimensional Mastery, Learning Rings & Flexible Streaks

**Initial Mastery Formula Proposal (`OQ-1` — transparent, tunable, pure function):**
- Each of the 4 dimensions (`recognition`, `recall`, `context`, `controlled_production`) is scored `0..100` independently using a bounded EWMA / confidence step:
  - First exposure (`study_view`): initializes `recognition` floor (`10`), stage `encountered`.
  - Correct observation in that dimension: `+18` (capped at `100`, scaled slightly by response confidence); incorrect observation: `-20` (floored at `0`, increments `downgrade_count` if previously `>= 80`).
  - `self_graded_recall` increments separate counters (`self_graded_recall_count`, `self_graded_recall_successes`) and does **not** inflate auto-graded `recall_score`.
  - `overall_stage`: `unseen` (no logs) → `encountered` (studied) → `emerging` (any dim ≥ 35) → `reliable` (recognition ≥ 70 & recall ≥ 60) → `mastered` (recognition ≥ 85, recall ≥ 80, context ≥ 70, controlled_production ≥ 70, plus `reps >= 3` on FSRS).
  - Always carries `production_scope_note = 'controlled_only'` (`INV-7`).

**Atomic EARS Requirements:**
- **E05-REQ-01:** `mastery_states` shall store 4 separate dimension scores (`recognition`, `recall`, `context`, `controlled_production`) plus separate `self_graded_recall` counters, updated transactionally from `review_logs` independently of `fsrs_card_states` (`INV-6`, `INV-7`).
- **E05-REQ-02:** Failing a previously `mastered` or `reliable` item shall decrease the relevant dimension score and record `downgrade_count` (`OKR-2`).
- **E05-REQ-03:** `daily_progress` shall track `Learn`, `Practice`, and `Remember` rings scaled by `daily_time_minutes` (`OQ-5` initial table: e.g., 15 min → 6 new / 15 practice / 10 successful recalls), advancing `Remember` **only** on successful recall observations (`INV-9`).
- **E05-REQ-04:** `streak_states` shall honor planned `rest_day` toggles without breaking the streak (`INV-10`) and surface weekly consistency (`X / 7` active days) in the user's configured IANA timezone.
- **E05-REQ-05:** `Home` (`/`) and `Progress` (`/progress`) shall display `LearningRingGroup`, `MasteryDimensionBar` (honestly labeled `Controlled Production`), Flexible Streak summary, `due` count, and a compact placeholder link to Explorer (`Discover`).

### Story E05-S01: Independent 4D Mastery Projector
- **Covers:** `E05-REQ-01`, `E05-REQ-02`, `CAP-8`, `OKR-2`, `INV-6`, `INV-7`
- **Acceptance Criteria:**
  - Pure `src/modules/mastery/projector.ts` computes dimension deltas and `overall_stage` from `ReviewLog` events.
  - Strictly enforces `production_scope_note = 'controlled_only'`.
  - Runs inside the same DB transaction as `POST /api/v1/practice/reviews` without reading/mutating `fsrs_card_states` scheduling intervals.
- **Verification:** Vitest unit tests covering progression, downgrade on lapse, `self_graded_recall` isolation, and stage thresholds.

### Story E05-S02: Learning Rings & Flexible Streak Engine
- **Covers:** `E05-REQ-03`, `E05-REQ-04`, `CAP-9`, `OKR-4`, `OKR-5`, `INV-9`, `INV-10`
- **Acceptance Criteria:**
  - Pure `src/modules/progress/` calculator handles timezone-safe day buckets, ring target scaling for `5–60 min`, `Remember` gating (`is_correct === true` recall only), planned `rest_day` toggle, and weekly consistency.
- **Verification:** Vitest unit tests covering failed recall NOT advancing `Remember`, rest day preserving streak, and midnight timezone rollover.

### Story E05-S03: Home Dashboard & Progress Analytics View
- **Covers:** `E05-REQ-05`, `CAP-9`, `OKR-4`, `OKR-5`
- **Acceptance Criteria:**
  - `Home` renders Today's Plan (`due` count, recommended session link), `LearningRingGroup` (accessible labels + numbers), Flexible Streak + Weekly Consistency card, and compact Explorer link to `/discover`.
  - `Progress` renders counts of words `encountered` / `recognized` / `recalled` / `mastered`, 4D `MasteryDimensionBar` with honest `Controlled Production` helper text, and 7-day ring history.
- **Verification:** Playwright E2E verifying ring updates after Practice session, rest-day toggle preserving streak, and bilingual EN/VI label rendering.
