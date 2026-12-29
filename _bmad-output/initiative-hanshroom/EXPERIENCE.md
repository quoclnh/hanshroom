---
title: "hanshroom — EXPERIENCE.md"
artifact: experience-architecture
status: draft-for-approval
created: "2026-12-30"
updated: "2026-12-30"
initiative: initiative-hanshroom
working_name: true
---

# hanshroom — Experience & Information Architecture (`EXPERIENCE.md`)

> Defines the 6-section navigation shell, responsive PWA behaviors, EN/VI i18n rules, user roles & flows, key screen states, and honest mastery microcopy. Complements [DESIGN.md](file:///c:/Users/Khanh/Repositories/hanshroom/_bmad-output/initiative-hanshroom/DESIGN.md).

## 1. Navigation & Information Architecture (Stable Across Phases 1–5)

Confirmed 6-section primary IA:

| Section | Icon Role | Desktop Sidebar | Mobile Bottom Bar | Phase 1 Role | Deferred Seams (Visible but Non-Disruptive) |
|---|---|---|---|---|---|
| **Home** | Home | 1st | 1st | Today's Learning Plan summary, 3 Learning Rings, Flexible Streak status, compact `due` count, compact Explorer teaser link | Adaptive reallocation (`E06`), Explorer stage badge (`E09`) |
| **Discover** | Compass | 2nd | 2nd | Browse predefined published collections (textbook, topic, level); filter/search; open collection detail | **Chinese Explorer** 5-stage map (`E09`) lives here |
| **My Learning** | BookOpen | 3rd | 3rd | Learner's selected/studied predefined vocabulary & sentences with mastery & review status | Personal Dictionary notes & Sentence Mining CRUD (`E12`) |
| **Practice** | Layers / Zap | 4th | 4th | Review Mode (FSRS due/overdue queue + numeric due badge) & deterministic exercise runner | Micro-challenges (`E08`), Boss Battles (`E11`) |
| **Progress** | BarChart | 5th | Overflow/5th* | Core mastery breakdown (4 dimensions), words encountered/recognized/recalled/mastered, ring & streak history | Expanded analytics (`E07`), Before vs. After (`E10`) |
| **Settings** | Settings | 6th (bottom) | Header gear or 6th* | Account/auth, UI language (`EN`/`VI`), daily time budget, learning preference, rest day toggle, theme, data export seam | Notifications (`E16`), Audio cache (`E14`) |

*\*Mobile ergonomics rule:* Bottom bar holds **5 primary tabs** (`Home`, `Discover`, `My Learning`, `Practice`, `Progress`) with `Settings` reliably reachable via top-right avatar/gear button on mobile (or all 6 compact if labels fit without truncation in Vietnamese). Vietnamese labels are ~15–25% longer than English — test layout overflow against **Vietnamese first**.

### Route Structure (Clean & Deep-Linkable)
- `/` → `Home`
- `/discover` → `Discover` (collections list + Explorer section seam)
- `/discover/collections/:collectionId` → Collection detail & "Add to My Learning" / "Start Studying"
- `/learning` → `My Learning` (filters: Vocabulary | Sentences, status, collection)
- `/study/:collectionId` → Focused Study Mode (hides persistent nav chrome for distraction-free focus, clear `Exit` button)
- `/practice` → `Practice` hub (due count, start Review Mode, quick exercise filter)
- `/practice/session` → Focused Review / Exercise Runner (FSRS + deterministic practice)
- `/progress` → `Progress` (mastery breakdown, rings history, weekly consistency)
- `/settings` → `Settings` (profile, EN/VI, daily goal, rest days, theme, sign out)
- `/auth/sign-in`, `/auth/sign-up` → Managed Auth entry routes
- `/onboarding` → First-time setup (language, daily time 5–60 min, learning preference)

## 2. Core User Flows & Screen States

### Onboarding (`UJ-1`)
- Step 1: UI language (`English` / `Tiếng Việt`) — applies immediately.
- Step 2: Daily time budget (`5 / 10 / 15 / 20 / 30 / 45 / 60 min`) with realistic preview (e.g., for 15 min balanced: ~4–5 min new vocab, ~6 min SRS review, ~4–5 min sentence practice).
- Step 3: Learning preference (`Balanced`, `Vocabulary-focused`, `Reading & sentences`, `Listening-focused`).
- Step 4: Quick redirect to `Home` with CTA to pick first collection in `Discover`.

### Study Mode (`UJ-2`)
- Shows one vocabulary item or sentence card at a time: Traditional Chinese (`zh-Hant-TW`), Pinyin toggle (default ON in Study), EN/VI translation, optional Sino-Vietnamese reading, part of speech, audio button, and published example sentences.
- Clear actions: `Listen` (`R`), `Show/Hide Pinyin`, `Next / Mark Studied`.
- Records study observation → updates `Learn` ring and initial `MasteryState` (`encountered` / `recognition`).
- **Empty/error states:** Missing audio shows graceful muted indicator ("Audio unavailable") rather than broken icon; unreviewed/draft items never appear.

### Practice / Review Mode (`UJ-3`)
- Starts with minimal calm header: progress bar (`3 / 12`), exercise type badge (`Recognition`, `Recall`, `Context`, `Controlled Production — Cloze`, `Controlled Production — Sentence Order`), and `Exit`.
- **Exercise mechanics (Phase 1 deterministic):**
  1. **Recognition:** Chinese word (+ optional audio) → pick correct meaning from 4 distractors.
  2. **Recall:** Meaning (EN/VI) → retrieve Chinese word (multiple choice or typed Hanzi/Pinyin + optional **self-graded recall** toggle recorded separately).
  3. **Context:** Published example sentence with target word highlighted → select contextual meaning.
  4. **Controlled Production (Cloze):** Published sentence with blank → choose/insert target vocabulary item (auto-graded).
  5. **Controlled Production (Sentence Reconstruction):** Scrambled tokens of a published sentence → tap/drag into correct order (auto-graded).
- After answer: immediate gentle feedback, audio replay, brief explanation/translation, and **FSRS rating** (`Again`, `Hard`, `Good`, `Easy`) showing next review interval preview.
- **Session summary:** Items reviewed, recall accuracy, Learning Rings updated (`Practice` always; `Remember` only on successful recall), and honest note if no items remain due today ("All caught up — come back tomorrow or study new words in Discover").

### Minimal Phase 1 Review-Due Indicators
- **`Home`:** Prominent calm card: *"12 items due today"* (with overdue count separated gently, never alarming red).
- **`Practice` nav item:** Small numeric badge when `due > 0`.
- **No** push/email notifications or red guilt banners in Phase 1 (`E16` is Phase 5).

### Honest Mastery & Controlled Production Microcopy
- Never display "100% fluent" or "Production mastered (free writing)" in Phase 1.
- Label the 4th dimension explicitly as **`Controlled Production`** *(EN)* / **`Vận dụng có kiểm soát`** *(VI)* with tooltip/helper text explaining: *"Measured via cloze and sentence reconstruction. Open-ended writing evaluation is planned for a future phase."*
- Record **Self-Graded Recall** separately with a distinct pill so learners understand what was auto-graded vs. self-assessed.

### Flexible Streaks & Rest Days (`UJ-4`)
- `Home` and `Progress` show **Weekly Consistency** (`4 / 5 days this week`) alongside current streak.
- One-tap **"Take a rest day"** toggle in `Settings` (and quick prompt on `Home` if user has 0 activity late in day) marks the day `rest_day` — preserves streak without penalty (`INV-10`).

## 3. Internationalization (EN/VI) & Script Rules

- All UI strings live in structured message catalogs (`en`, `vi`) from Day 1 — zero hardcoded UI prose in components.
- Locale switcher in `Settings` and onboarding updates UI immediately and persists to `UserPreference.ui_locale`.
- Content translations display the user's active UI locale prominently (`en` or `vi`), with optional toggle to also peek at the other language + **Sino-Vietnamese (Hán-Việt)** reading when present.
- Primary learning script: **Traditional Chinese (`zh-Hant-TW`)**. Pronunciation: **Pinyin with tone marks only** (no Zhuyin/Bopomofo in Phase 1).
- Dates, numbers, and relative review intervals ("in 3 days" / "trong 3 ngày") formatted via `Intl.DateTimeFormat` / `Intl.RelativeTimeFormat`.

## 4. PWA & Cross-Device UX Requirements

- Installable web manifest (`name`, `short_name`, icons, `theme_color`, `display: standalone`).
- Safe-area padding (`env(safe-area-inset-*)`) for iOS/Android installed home-screen mode.
- Online-first Phase 1 behavior: if network drops mid-session, show a calm inline banner ("You're offline — reconnect to save your review") and prevent silent data loss by keeping the current answer state in memory until retry succeeds. *(Full offline review queue + background sync deferred to `E14`.)*
- Audio playback unlocks cleanly on user gesture (mobile Safari/Chrome policy) and handles slow/failed network loads gracefully.

## 5. UX-to-Epic Traceability

- `Home` + `Settings` + `Onboarding` + `Auth` + 6-section shell + EN/VI i18n → **`E01`** (with daily summary widgets completed in **`E05`**)
- `Discover` + `My Learning` + `Study Mode` → **`E03`** (powered by **`E02`** published catalog)
- `Practice` hub + Exercise Runner + FSRS rating flow → **`E04`**
- `LearningRingGroup` + `MasteryDimensionBar` + `Flexible Streaks` + `Progress` view → **`E05`**
- Explorer map (inside `Discover`) → **`E09`** (Phase 3)
