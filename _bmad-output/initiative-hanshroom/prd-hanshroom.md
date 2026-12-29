---
title: "hanshroom — Initiative PRD Spine"
template: prd
label: "Initiative PRD"
version: 1.5.0
description: "Outcomes, guardrails, shared nouns, capabilities matrix, and epic map for hanshroom across Phases 1–5."
status: accepted-provisional
created: "2026-12-30"
updated: "2026-12-30"
source: "PRODUCT_SPEC.md"
working_name: true
---

# hanshroom — Initiative PRD Spine

> **Status:** Accepted as provisional planning baseline (2026-12-30). Open questions marked below are carried into UX/Architecture/Epic Inception; implementation does not start until the consolidated approval package is signed off.
> **Source of truth:** Original brainstorm preserved unchanged at [PRODUCT_SPEC.md](file:///c:/Users/Khanh/Repositories/hanshroom/PRODUCT_SPEC.md).

## Table of Contents

- [Problem and users](#problem-and-users)
- [OKRs](#okrs)
- [Scope and non-goals](#scope-and-non-goals)
- [Invariants](#invariants)
- [Shared nouns and seams](#shared-nouns-and-seams)
- [Journeys](#journeys)
- [Capabilities Matrix](#capabilities-matrix)
- [Epic map](#epic-map)
- [PRODUCT_SPEC.md Traceability](#product_specmd-traceability)
- [Deferred decisions and risks](#deferred-decisions-and-risks)

---

## Problem and users

**Audience & inputs:** Product owner, architects, UX designer, and autonomous coding agents. Built from [PRODUCT_SPEC.md](file:///c:/Users/Khanh/Repositories/hanshroom/PRODUCT_SPEC.md) (preserved unchanged) plus confirmed product decisions recorded on 2026-12-30.

**Working name:** `hanshroom` is an internal working name, not a finalized public brand.

**The problem:** Adult learners studying Taiwan Mandarin (Traditional Chinese) commonly juggle disconnected tools: spaced-repetition flashcard decks that reward review clicks without verifying real comprehension or usage, gamified apps that prioritize streaks and XP over long-term retention, and static textbooks that do not adapt daily workload to real life. Learners accumulate review backlogs, forget words they thought they knew, and struggle to see tangible progress.

**What this is:** A personal-first, public-ready Progressive Web App (PWA) combining **FSRS spaced repetition**, **four-dimension vocabulary mastery**, an **adaptive daily learning plan**, and **meaningful progression (Learning Rings, Flexible Streaks, Chinese Explorer)**—built around Traditional Chinese and Pinyin, initially seeded with vocabulary aligned with *當代中文課程 (A Course in Contemporary Chinese)* under strict content-licensing separation.

**Who it serves:**
- **Primary user (Phase 1 — Learner):** Personal/private Taiwan Mandarin learner (and later public learners) with English or Vietnamese UI preference who wants effective, sustainable 5–60 minute daily sessions.
- **Secondary user (Internal — Content Reviewer / Curator):** Maintains and reviews predefined vocabulary, AI-generated example sentences, grammar patterns, and collections before anything becomes learner-facing.

**Non-users (at launch):** Classroom teachers requiring LMS grading dashboards, learners seeking Zhuyin/Bopomofo-first instruction, learners wanting Simplified Chinese as primary script, and users seeking global competitive leaderboards.

---

## OKRs

*Note: All numeric bands below are **proposals** for user approval (not yet finalized). No key result counts pure time-in-app or raw click volume.*

### Objective 1 — Genuine, measurable Mandarin retention and mastery
Deliver a Phase 1 learning loop where learners reliably recognize, recall, and apply vocabulary over time rather than merely clicking through reviews.

| ID | Measure | Current Baseline | Passable *(ship floor)* | Good *(target)* | Excellent *(stretch)* | How measured & when read | Owning Epics |
|---|---|---|---|---|---|---|---|
| **OKR-1** | **Recall accuracy on due FSRS reviews** (7-day rolling average across active learners) | N/A (greenfield) | ≥ 75% | ≥ 85% | ≥ 92% | Aggregated `ReviewLog` accuracy by review mode, read weekly post-Phase 1 launch | E04, E05, E06 |
| **OKR-2** | **Vocabulary progression integrity** (% of items marked "mastered" that retain ≥ 80% recall on subsequent scheduled review) | N/A (greenfield) | ≥ 80% | ≥ 88% | ≥ 94% | Join `MasteryState` milestones vs. subsequent `ReviewLog` outcomes, read monthly | E04, E05, E07 |
| **OKR-3** | **Content quality gate** (% of learner-facing sentences and vocab with valid provenance, license status, and `review_status = published`) | N/A (greenfield) | 100% | 100% | 100% | Automated CI / DB query check before every release & runtime query guard | E02, E14 |

### Objective 2 — Sustainable daily habit within the learner's real time budget
Help learners complete realistic daily study sessions consistently without anxiety or overwhelming review backlogs.

| ID | Measure | Current Baseline | Passable *(ship floor)* | Good *(target)* | Excellent *(stretch)* | How measured & when read | Owning Epics |
|---|---|---|---|---|---|---|---|
| **OKR-4** | **Daily plan completion rate** (% of started sessions completing within ±25% of user's chosen time budget) | N/A (greenfield) | ≥ 65% | ≥ 80% | ≥ 90% | Session telemetry (`DailyPlan` target vs. actual active duration), read weekly | E01, E05, E06 |
| **OKR-5** | **Weekly consistency & recovery** (% of active learners studying ≥ 4 days/week, or returning within 72h after a missed/rest day) | N/A (greenfield) | ≥ 50% | ≥ 65% | ≥ 80% | `DailyProgress` / `StreakState` weekly rollup (excluding planned rest days) | E05, E08, E10 |

### Objective 3 — Reliable, accessible, cross-device PWA foundation
Provide a fast, responsive, bilingual (EN/VI) experience ready for multi-user public evolution.

| ID | Measure | Current Baseline | Passable *(ship floor)* | Good *(target)* | Excellent *(stretch)* | How measured & when read | Owning Epics |
|---|---|---|---|---|---|---|---|
| **OKR-6** | **Core interactive latency & load** (mobile p95 API read latency; PWA installability checks) | N/A (greenfield) | p95 ≤ 400 ms; PWA installable | p95 ≤ 250 ms; LCP ≤ 2.5 s | p95 ≤ 150 ms; LCP ≤ 1.8 s | Synthetic + RUM/server metrics on key study/review routes | E01, E03, E04 |

**OKR validation notes (2026-12-30):**
- **OKR-1 & OKR-2** are cleanly measurable from `ReviewLog` + `MasteryState` once Phase 1 ships, though a statistically meaningful baseline requires ≥ 2–4 weeks of real review history for personal-first usage (early readings are directional, not release-blocking for day 1).
- **OKR-3** is 100% deterministic and CI/runtime verifiable from Day 1.
- **OKR-4** requires capturing active study session start/end timestamps (idle-capped) to measure duration reliably without inflating numbers when tabs stay open.
- **OKR-5** works once ≥ 2 weeks of `DailyProgress` / `StreakState` exist; personal-first single-user readings are binary/trend rather than cohort percentages until public release.
- **OKR-6** is reliably measurable from Day 1 via Lighthouse PWA/LCP checks and server route timing.

**Minimal Phase 1 review-due indicators (without pulling `E16` notifications forward):**
- In-app numeric badge/count on `Home` (Today's Learning Plan) and the `Practice` navigation tab showing items currently due (`FsrsCardState.due <= now`). No push/email notifications until `E16` (Phase 5).

**Counter-metrics (keeping OKRs honest):**
- **Average session duration** (guards **OKR-4** / **OKR-5**): rising session time without rising **OKR-1** signals friction or grind, not better learning.
- **Overdue review ratio** (guards **OKR-1** / **OKR-4**): ensures learners aren't cherry-picking easy new words while letting due reviews pile up.
- **Mastery downgrade rate** (guards **OKR-2**): catches mastery criteria that are too lenient (rapidly promoting then failing).

---

## Scope and non-goals

### Confirmed In Now — Phase 1 (P0 Foundation — detailed inception next)
- Authentication and user accounts from Day 1, with cloud-backed persistence scoped to individual user ownership.
- Installable, responsive PWA (online-first for Phase 1; architecture must not block future offline review/sync).
- Extensible i18n framework supporting **English** and **Vietnamese** UI from Day 1.
- Traditional Chinese as primary learning script; **Pinyin** as the sole pronunciation system in Phase 1 (no Zhuyin/Bopomofo).
- Separate content-ingestion/review pipeline carrying `source_attribution`, `source_type`, `license_status`, and `review_status`.
- Predefined vocabulary, sentence, and learning collection datasets aligned with *當代中文課程* for personal/private development.
- Study Mode and `Discover` / `My Learning` browsing over predefined content (including stable 6-section IA: `Home`, `Discover`, `My Learning`, `Practice`, `Progress`, `Settings`).
- FSRS spaced repetition engine and review scheduling, modeled **separately** from four-dimension mastery state.
- Four-dimension vocabulary mastery (`Recognition`, `Recall`, `Context`, `Controlled Production`):
  - Deterministic auto-graded exercises (`cloze` / fill-in-the-blank, `sentence reconstruction`) count as **controlled production**.
  - Optional self-graded recall recorded separately.
  - Explicitly **must not** claim to measure open-ended production ability.
- **Learning Rings** (`Learn`, `Practice`, `Remember`) and **Flexible Streaks** (user-defined daily time goal, rest days, weekly consistency).
- Core learning progress visualization on `Home` and `Progress`.

### Deferred to Later Phases (Initiative/Epic Level Only)
- **Phase 2 (P1):** Adaptive dynamic daily workload reallocation, overdue review prioritization algorithm, Learning Intelligence foundation (weak-area recommendations), expanded learning modes & statistics.
- **Phase 3 (P2):** Micro-challenges (daily/weekly/topic/milestone), Chinese Explorer 5-stage journey inside `Discover` (with compact progress link on `Home`), Discovery Rewards & contemporary Chinese idioms, Upcoming Reviews view, Before vs. After progress comparisons.
- **Phase 4 (P3):** Boss Battles, advanced reading & listening, free-form **Sentence Mining CRUD**, **Vocabulary CRUD**, **Personal Dictionary notes**, user-created collections, **XP & Keys economy** *(deferred, architecture leaves extension seam without overengineering)*, **runtime AI assistance** (explainer, sentence analyzer, example/quiz generator, open-ended production grading).
- **Phase 5 (P4):** Public-release original/licensed content pipeline, offline review queue + audio caching + background sync/conflict resolution, optional social features (friend challenges, weekly accuracy challenges, collaborative goals, small private groups), customizable notifications.

### Never (Explicit Product Non-Goals)
- Meaningless XP accumulation or activity-volume-only rewards (`PRODUCT_SPEC.md` §1.3).
- Global competitive leaderboards as a primary motivation.
- Punishing streak resets that invalidate long-term progress.
- Random loot boxes, gambling-like rewards, or compulsive engagement loops.
- Redistributing copyrighted textbook content or textbook audio publicly without explicit authorization.
- Collapsing distinct mastery dimensions into a single opaque activity score.
- Assuming textbook vocabulary, definitions, examples, and audio share identical licensing permissions.
- Overengineering Phase 1 for multi-service microservices or unvalidated future features.

---

## Invariants

Binary pass/fail rules inherited by every epic (EARS Ubiquitous / Unwanted syntax):

- **INV-1 — Published-only learner delivery:** The learner-facing content API shall serve only content items where `review_status = published`.
- **INV-2 — Content provenance & licensing metadata:** Every content item and media asset shall carry non-null `source_attribution`, `source_type` (`textbook` | `ai_generated` | `original` | `licensed`), `license_status` (`private_only` | `licensed_public` | `original_public`), and `review_status` (`draft` | `reviewed` | `published` | `deprecated`).
- **INV-3 — Per-asset license separation:** The content model shall record `license_status` and `source_attribution` independently for vocabulary entries, definitions, example sentences, and audio assets so textbook permissions are never implicitly inherited across linked records.
- **INV-4 — Private vs. public distribution boundary:** IF a deployment environment runs in `public` mode, THEN the content delivery layer shall exclude all records and assets with `license_status = private_only`.
- **INV-5 — Ingestion/delivery separation:** Content ingestion, AI sentence generation, and editorial review workflows shall be isolated from learner-facing request paths and require explicit human approval before transitioning `ai_generated` items to `published`.
- **INV-6 — Separate FSRS and mastery state:** The system shall store FSRS scheduling state (`stability`, `difficulty`, `due`, `lapses`, `state`, etc.) and four-dimension mastery state (`recognition`, `recall`, `context`, `controlled_production`) in distinct records linked by `user_id` and `item_id`, never conflated into a single score.
- **INV-7 — Honest production-mastery labeling:** IF an item's production evidence comes solely from cloze, sentence reconstruction, or self-graded recall, THEN the UI and mastery model shall label it as controlled production / self-graded recall and shall not represent it as open-ended production mastery.
- **INV-8 — Strict user data ownership:** Every user-owned learning record (`ReviewLog`, `FsrsCardState`, `MasteryState`, `DailyProgress`, `StreakState`, `UserPreference`, `UserCollectionSelection`) shall be scoped by `user_id` and enforce authorization so one user cannot read or mutate another user's data.
- **INV-9 — Educational integrity of Learning Rings:** The `Remember` Learning Ring shall advance only from successful recall/retention observations, never from mere session opens or activity completion alone.
- **INV-10 — Non-punishing streaks:** IF a user takes a planned rest day, THEN the Flexible Streak engine shall preserve the streak without marking it broken.
- **INV-11 — Core performance and reliability floor:** The system shall maintain at least the Passable band of **OKR-3** (100% metadata/publish guard), **OKR-6** (PWA installable, p95 API latency ≤ 400 ms).
- **INV-12 — Deterministic source preservation:** No automated workflow or planning edit shall overwrite or remove `PRODUCT_SPEC.md`.

---

## Shared nouns and seams

| Noun | Definition | Major States | Owning Domain / Record |
|---|---|---|---|
| **User** | Authenticated learner (or curator) account with locale (`en`/`vi`), daily time commitment, and preference settings | `active`, `suspended`, `deleted` | Identity & Auth (`E01`) |
| **ContentItem (Vocabulary / Sentence)** | Predefined learning item (Traditional Chinese + Pinyin + EN/VI meanings + optional Sino-Vietnamese/POS/grammar tags) | `draft` → `reviewed` → `published` → `deprecated` | Content Catalog (`E02`) |
| **MediaAsset** | Pronunciation audio or reference asset attached to a ContentItem, carrying its own independent license/provenance | `draft` → `reviewed` → `published` → `deprecated` | Content Catalog (`E02`) |
| **Collection** | Predefined grouping of Vocabulary and/or Sentences (textbook lesson, practical topic, level, or Explorer stage mapping) | `draft`, `published`, `archived` | Content Catalog (`E02`) |
| **UserLearningSelection** | Tracks which predefined collections, vocabulary, or sentences a user has added to `My Learning` | `selected`, `studying`, `paused`, `archived` | Learning Delivery (`E03`) |
| **ReviewEvent / ReviewLog** | Immutable append-only record of every study/practice/review observation (exercise type, prompt mode, user response, grade/outcome, timestamp, duration) | immutable append-only | Practice & FSRS (`E04`) |
| **FsrsCardState** | Per-user, per-item FSRS memory state governing *when* to review next (`due`, `stability`, `difficulty`, `reps`, `lapses`, `state`) | `new`, `learning`, `review`, `relearning` | FSRS Engine (`E04`) |
| **MasteryState** | Per-user, per-item four-dimension demonstrated ability (`recognition`, `recall`, `context`, `controlled_production`, plus separate optional `self_graded_recall` evidence) | per-dimension confidence/level (`unseen` → `encountered` → `emerging` → `reliable` → `mastered`)* | Mastery Engine (`E05`) |
| **DailyProgress / LearningRings** | Per-user daily rollup driving the 3 rings (`Learn`, `Practice`, `Remember`) and session time budget | `in_progress`, `complete`, `rest_day` | Progress & Habits (`E05`) |
| **StreakState** | Per-user flexible consistency tracking (current streak, weekly active days, planned rest days, recovery state) | `active`, `rest_day`, `recovering`, `reset` | Progress & Habits (`E05`) |
| **DailyPlan** | Recommended daily study allocation derived from user commitment, overdue reviews, and (in Phase 2) adaptive intelligence | `generated`, `in_progress`, `completed`, `expired` | Dashboard / Adaptive Plan (`E05`, `E06`) |
| **ExplorerStage** *(Phase 3)* | Presentation/navigation layer mapping proficiency gates over existing predefined `Collection` records | `locked`, `unlocked`, `completed` | Chinese Explorer (`E09`) |

*\*Exact mastery stage thresholds and formulas are tracked in **OQ-1** (to be settled in `E05` epic inception).*

```mermaid
flowchart LR
    ContentPipeline["Offline Content Pipeline\n(Textbook / AI Draft / Human Review)"] -->|"published items +\nprovenance & license"| ContentCatalog["Content Catalog\n(Read-only to learners)"]
    Learner["Learner (PWA, EN/VI)"] -->|"Auth & Preferences"| Auth["Managed Auth"]
    Learner -->|"Browse / Select / Study"| Learning["Learning & Delivery"]
    ContentCatalog --> Learning
    Learning -->|"Practice / Review"| Practice["FSRS & Practice Engine"]
    Practice -->|"append-only"| ReviewLog["ReviewLog"]
    ReviewLog --> FSRS["FsrsCardState"]
    ReviewLog --> Mastery["MasteryState (4D)"]
    ReviewLog --> Rings["LearningRings & Streaks"]
    FSRS --> Plan["DailyPlan & Home Dashboard"]
    Mastery --> Plan
    Rings --> Plan
```

**External seams (stack-agnostic — evaluated during Architecture Spine):**
- **Managed Authentication Provider:** Handles user sign-in, session tokens, password/OAuth flows; app owns `user_id` domain records.
- **Cloud PostgreSQL Database:** Primary durable store for user progress, FSRS state, mastery state, and published content catalog.
- **Object Storage / CDN (for Audio Assets):** Serves pronunciation audio files tagged with independent `license_status`; isolated behind asset URLs so private vs. public buckets stay separate.
- **Offline Content-Authoring AI (non-runtime in Phase 1):** Generates draft example sentences fed into human review (`E02`); **never** called from learner-facing request paths in Phase 1.

---

## Journeys

- **UJ-1 — First-time onboarding & daily goal setup** (`E01` → `E03` → `E05`):
  New learner signs up, chooses UI language (`EN` or `VI`), selects a realistic daily time budget (5–60 min) and learning preference (`balanced`, `vocabulary`, `reading/sentence`, `listening`), lands on `Home` with an initial `DailyPlan` and empty `LearningRings`, and navigates to `Discover` to pick a starting textbook lesson or topic collection.
- **UJ-2 — Learn new vocabulary & sentences (Study Mode)** (`E03` → `E04` → `E05`):
  Learner opens a collection or `My Learning`, studies Traditional Chinese words with Pinyin, EN/VI meanings, audio, and published example sentences. Completing study steps records `ReviewEvent` observations, initializes `FsrsCardState`, advances the `Learn` ring, and updates initial `MasteryState` (`encountered` / `recognition`).
- **UJ-3 — Daily spaced repetition & active practice (Review Mode)** (`E04` → `E05`):
  Returning learner checks `Home` for due reviews, starts Review Mode, answers deterministic exercises (recognition, recall, context, cloze, sentence reconstruction, optional self-graded recall). Each attempt appends to `ReviewLog`, updates `FsrsCardState` (next review interval) **separately** from `MasteryState` (dimension confidence), and advances `Practice` and `Remember` (only on successful recall) rings.
- **UJ-4 — Flexible streak & rest day** (`E05`):
  Learner hits a busy day, marks a planned rest day (or misses a day and returns within the recovery window). Weekly consistency updates honestly and the streak is not harshly reset.
- **UJ-5 — Content ingestion & editorial review** (`E02`):
  Curator imports vocabulary aligned with *當代中文課程* or generates draft AI example sentences offline, tags `source_attribution`, `source_type`, and per-asset `license_status`, reviews accuracy in a separate authoring workflow, and flips approved items from `draft` → `reviewed` → `published` so learners can see them.
- **UJ-6 — Adaptive exploration & mastery growth** *(Phases 2–4: `E06`–`E11`)*:
  Learner follows an adaptive daily plan tuned to weak areas, completes 2–5 minute micro-challenges, unlocks Chinese Explorer stages inside `Discover` through demonstrated mastery, collects useful contemporary idioms, checks Before vs. After progress, and tackles end-of-unit Boss Battles.

---

## Capabilities Matrix

| ID | Capability | Owning Epics | OKRs Moved | Phase / Status |
|---|---|---|---|---|
| **CAP-1** | Authentication, user accounts, and user-owned cloud persistence | E01 | OKR-6 | Phase 1 (P0) |
| **CAP-2** | Responsive installable PWA shell, EN/VI i18n, 6-section IA (`Home`, `Discover`, `My Learning`, `Practice`, `Progress`, `Settings`), onboarding preferences | E01 | OKR-4, OKR-6 | Phase 1 (P0) |
| **CAP-3** | Separate content ingestion, provenance/licensing metadata, and human review gate (`draft` → `reviewed` → `published`) | E02, E14 | OKR-3 | Phase 1 (P0) + Phase 5 (P4) |
| **CAP-4** | Predefined vocabulary, sentence, audio, and collection datasets (Traditional Chinese + Pinyin + EN/VI, 當代中文課程 aligned for private dev) | E02, E14 | OKR-3 | Phase 1 (P0) + Phase 5 (P4) |
| **CAP-5** | Collection discovery (`Discover`), `My Learning` selection view, and Study Mode delivery | E03 | OKR-4, OKR-6 | Phase 1 (P0) |
| **CAP-6** | FSRS spaced repetition engine, append-only `ReviewLog`, and Review Mode scheduling | E04 | OKR-1, OKR-2 | Phase 1 (P0) |
| **CAP-7** | Multi-modal deterministic practice exercises (Recognition, Recall, Context, Controlled Production: cloze + sentence reconstruction; optional self-graded recall) | E04 | OKR-1, OKR-2 | Phase 1 (P0) |
| **CAP-8** | Four-dimension vocabulary mastery model (separate from FSRS) & core mastery tracking | E05 | OKR-2 | Phase 1 (P0) |
| **CAP-9** | Learning Rings (`Learn`, `Practice`, `Remember`), Flexible Streaks, Home daily summary, and core Progress view | E05 | OKR-4, OKR-5 | Phase 1 (P0) |
| **CAP-10** | Adaptive dynamic daily learning plan & overdue review prioritization | E06 | OKR-1, OKR-4 | Phase 2 (P1) |
| **CAP-11** | Learning Intelligence foundation (weak-area tracking, actionable recommendations) | E07 | OKR-1, OKR-2 | Phase 2 (P1) |
| **CAP-12** | Expanded learning modes & personal learning statistics | E07 | OKR-4, OKR-5 | Phase 2 (P1) |
| **CAP-13** | Micro-challenges (daily, weekly, topic, milestone; 2–5 min) | E08 | OKR-5 | Phase 3 (P2) |
| **CAP-14** | Chinese Explorer 5-stage progressive journey (inside `Discover`, progress link on `Home`) | E09 | OKR-2, OKR-5 | Phase 3 (P2) |
| **CAP-15** | Discovery Rewards & contemporary Chinese idioms collection | E09 | OKR-5 | Phase 3 (P2) |
| **CAP-16** | Supportive Upcoming Reviews visualization | E10 | OKR-1, OKR-4 | Phase 3 (P2) |
| **CAP-17** | Before vs. After visible learning progress comparisons | E10 | OKR-2, OKR-5 | Phase 3 (P2) |
| **CAP-18** | Boss Battles & advanced reading/listening comprehension | E11 | OKR-1, OKR-2 | Phase 4 (P3) |
| **CAP-19** | Personal Dictionary notes, Sentence Mining CRUD, Vocabulary CRUD, user-created collections | E12 | OKR-2 | Phase 4 (P3) |
| **CAP-20** | Gamification economy (XP & Keys) — *deferred; seam preserved, anti-farming required* | E13 | OKR-5 | Phase 4 (P3, conditional) |
| **CAP-21** | Runtime AI assistance (explainer, sentence analyzer, example/quiz gen, open-ended production grading) | E13 | OKR-1, OKR-2 | Phase 4 (P3) |
| **CAP-22** | Public-release original/licensed content pipeline separating `private_only` assets | E14 | OKR-3 | Phase 5 (P4) |
| **CAP-23** | Offline review queue, audio caching, background sync & conflict resolution | E14 | OKR-6 | Phase 5 (P4) |
| **CAP-24** | Optional social features (friend challenges, weekly accuracy, small private groups; no global leaderboard) | E15 | OKR-5 | Phase 5 (P4) |
| **CAP-25** | Customizable, non-fear-based notifications | E16 | OKR-5 | Phase 5 / TBD |

---

## Epic map

### Phase 1 — Core Learning Foundation (P0 — Detailed Inception Next)

#### E01: Identity, Preferences & I18n PWA Shell
- **Capabilities:** `CAP-1`, `CAP-2` | **OKRs:** `OKR-4`, `OKR-6`
- Delivers Day-1 user authentication, user-scoped cloud persistence foundation, installable responsive PWA shell, extensible EN/VI i18n, stable 6-section navigation (`Home`, `Discover`, `My Learning`, `Practice`, `Progress`, `Settings`), and onboarding for daily time commitment + learning preference.
- **Done check:** A new user signs up, switches between EN and VI, sets a daily time goal, installs the PWA, and reloads with state persisted under their own `user_id`.
- **Needs:** None (first vertical foundation epic).
- *Saved for this epic:* Daily time options 5/10/15/20/30/45/60 min; learning preferences (Balanced, Vocabulary, Reading/Sentence, Listening); Traditional Chinese + Pinyin only (no Zhuyin); clearly mark deferred sub-sections inside the 6-tab IA.

#### E02: Content Governance & Authoring Pipeline
- **Capabilities:** `CAP-3`, `CAP-4` | **OKRs:** `OKR-3`
- Delivers the isolated offline content-ingestion and review schema/CLI/tooling storing Traditional Chinese, Pinyin, EN/VI meanings, optional Sino-Vietnamese/POS/grammar tags, linked audio assets, and mandatory per-item/per-asset `source_attribution`, `source_type`, `license_status`, and `review_status`.
- **Done check:** Only `review_status = published` items pass into learner-facing queries; `draft` AI sentences and `private_only` items are enforced by automated tests.
- **Needs:** DB foundation from `E01` (or runs concurrently in schema design).
- *Saved for this epic:* Private dev seed aligned with *當代中文課程*; human review required for AI-generated sentences before publication; independent license fields on vocab vs. definitions vs. examples vs. audio.

#### E03: Curated Discovery & Study Mode
- **Capabilities:** `CAP-5` | **OKRs:** `OKR-4`, `OKR-6`
- Delivers `Discover` (predefined textbook/topic/level collections), `My Learning` (selected/studied predefined vocab & sentences with status), and Study Mode (word/sentence inspection, Pinyin, EN/VI translations, audio playback).
- **Done check:** An authenticated learner browses a published collection, adds items to `My Learning`, studies them with audio and example sentences, and records initial study events.
- **Needs:** `E01`, `E02`.
- *Saved for this epic:* No user-created collections or free-form Sentence Mining CRUD in Phase 1; `Discover` also hosts a placeholder/seam for Chinese Explorer (Phase 3).

#### E04: FSRS Spaced Repetition & Active Practice
- **Capabilities:** `CAP-6`, `CAP-7` | **OKRs:** `OKR-1`, `OKR-2`
- Delivers the append-only `ReviewLog`, separate `FsrsCardState` scheduling engine, Review Mode (due/overdue vocab & sentences), and deterministic exercises: recognition, recall, context interpretation, **controlled production** (cloze / fill-in-the-blank, sentence reconstruction), plus optional separately recorded self-graded recall.
- **Done check:** Completing a review updates `FsrsCardState.due` correctly via FSRS without mutating mastery formulas directly, logs the exact exercise evidence, and accurately grades cloze/sentence reconstruction.
- **Needs:** `E01`, `E02`, `E03`.
- *Saved for this epic:* Never label cloze, sentence reconstruction, or self-graded recall as open-ended production mastery.

#### E05: Multidimensional Mastery, Learning Rings & Flexible Streaks
- **Capabilities:** `CAP-8`, `CAP-9` | **OKRs:** `OKR-2`, `OKR-4`, `OKR-5`
- Delivers the independent 4-dimension `MasteryState` calculator (explicitly mapping evidence per dimension), daily `LearningRings` (`Learn`, `Practice`, `Remember`), `StreakState` (rest days, weekly consistency, recovery), `Home` dashboard daily summary (including compact Explorer link placeholder), and core `Progress` view.
- **Done check:** Completing a review updates `Practice`; `Remember` increments only on successful recall observations; marking a rest day preserves streak; failing a previously mastered item adjusts mastery confidence downward.
- **Needs:** `E04`.
- *Saved for this epic:* Exact mastery thresholds/weights and decay rules to be finalized in `E05` epic inception (`OQ-1`).

---

### Phase 2 — Adaptive Personal Learning (P1 — Initiative/Epic Level Only)

#### E06: Adaptive Daily Plan & Review Prioritization
- **Capabilities:** `CAP-10` | **OKRs:** `OKR-1`, `OKR-4`
- Dynamically allocates daily time across overdue reviews, upcoming important reviews, new vocab, and sentence practice based on user commitment, accuracy, and preferences. Recalculates when commitment changes.
- **Needs:** `E04`, `E05`.

#### E07: Learning Intelligence & Expanded Analytics
- **Capabilities:** `CAP-11`, `CAP-12` | **OKRs:** `OKR-1`, `OKR-2`, `OKR-4`, `OKR-5`
- Implements the Observe → Understand → Adapt loop: tracks weak topics, recognition-vs-recall gaps, difficult grammar/sentence patterns; surfaces actionable recommendations; expands personal learning stats and learning mode selection.
- **Needs:** `E04`, `E05`, `E06`.

---

### Phase 3 — Personal Gamification & Exploration (P2 — Initiative/Epic Level Only)

#### E08: Micro-Challenges
- **Capabilities:** `CAP-13` | **OKRs:** `OKR-5`
- 2–5 minute daily, weekly, milestone, and topic challenges (Vocabulary Sprint, Sentence Detective, Grammar Challenge, Memory Challenge, Reading Challenge, Listening Challenge).
- **Needs:** `E04`, `E05`.

#### E09: Chinese Explorer & Discovery Rewards
- **Capabilities:** `CAP-14`, `CAP-15` | **OKRs:** `OKR-2`, `OKR-5`
- 5-stage progressive journey (`Beginner Village`, `Market District`, `Story Forest`, `Culture City`, `Literature Mountain`) rendered inside `Discover` (with compact progress link on `Home`) over existing collections, unlocked by demonstrated mastery—plus useful Discovery Rewards and contemporary Chinese idiom collection.
- **Needs:** `E03`, `E05`.

#### E10: Upcoming Reviews & Before/After Progress
- **Capabilities:** `CAP-16`, `CAP-17` | **OKRs:** `OKR-1`, `OKR-2`, `OKR-4`, `OKR-5`
- Supportive Upcoming Reviews forecast (due today, overdue, approaching, difficult) and Before vs. After tangible improvement snapshots (e.g., reliably known words 30 days ago vs. today).
- **Needs:** `E04`, `E05`.

---

### Phase 4 — Advanced Learning & Content Ownership (P3 — Initiative/Epic Level Only)

#### E11: Boss Battles & Advanced Comprehension
- **Capabilities:** `CAP-18` | **OKRs:** `OKR-1`, `OKR-2`
- End-of-unit multi-skill Boss Battles (e.g., ordering food scenario) plus longer reading passages and advanced listening exercises.
- **Needs:** `E04`, `E05`, `E09`.

#### E12: Personal Dictionary, Sentence Mining & CRUD
- **Capabilities:** `CAP-19` | **OKRs:** `OKR-2`
- User-created Vocabulary CRUD, Sentence Mining CRUD, personal dictionary notes/search/filtering, and user-created collections (future OCR / browser extension seams).
- **Needs:** `E02`, `E03`, `E05`.

#### E13: Deferred Economy (XP & Keys) & Runtime AI Assistance
- **Capabilities:** `CAP-20`, `CAP-21` | **OKRs:** `OKR-1`, `OKR-2`, `OKR-5`
- Conditional future epic for optional XP/Keys (only if validated against anti-farming principles) and runtime AI assistance (Vocabulary Explainer, Sentence Analyzer, Example/Quiz Generator, open-ended Production grading).
- **Needs:** `E02`, `E05`, `E07`.

---

### Phase 5 — Public Release, Offline Sync & Optional Social (P4 — Initiative/Epic Level Only)

#### E14: Public-Release Content Pipeline & Offline Sync
- **Capabilities:** `CAP-22`, `CAP-23` | **OKRs:** `OKR-3`, `OKR-6`
- Replaces `private_only` textbook content with original/licensed datasets for public mode; implements offline review queue, cached audio assets, background sync, and conflict resolution (`ReviewLog` append-only merge + FSRS deterministic replay).
- **Needs:** `E02`, `E04`.

#### E15: Optional Social & Community Learning
- **Capabilities:** `CAP-24` | **OKRs:** `OKR-5`
- Opt-in friend recall challenges, weekly accuracy challenges, collaborative goals, and small private learning groups. No global leaderboard.
- **Needs:** `E01`, `E05`, `E08`.

#### E16: Customizable Smart Notifications
- **Capabilities:** `CAP-25` | **OKRs:** `OKR-5`
- Opt-in, non-fear-based daily reminders, reviews due today, weekly progress summary, milestone/discovery alerts, and optional streak reminder.
- **Needs:** `E01`, `E05`.

**Recommended first epic:** **`E01`** (Identity, Preferences & I18n PWA Shell), immediately followed by **`E02`** (Content Governance & Authoring Pipeline) so **`E03 → E04 → E05`** deliver a complete end-to-end vertical learning slice quickly.

---

## `PRODUCT_SPEC.md` Traceability

Every section of [PRODUCT_SPEC.md](file:///c:/Users/Khanh/Repositories/hanshroom/PRODUCT_SPEC.md) is accounted for:

| `PRODUCT_SPEC.md` Section | Mapped Target |
|---|---|
| §1 Vision, Philosophy, What to Avoid | Problem & users, Scope/Non-goals, `INV-6`–`INV-10` |
| §2 Target Learning Experience & Content Strategy | `CAP-3`, `CAP-4`, `CAP-5` (`E02`, `E03`, `E14`) |
| §3 Core Learning Game Loop (`Learn → Practice → Master → Discover`) | `UJ-2`, `UJ-3`, `UJ-6`; `E03`–`E05`, `E09` |
| §4 Learning Modes (Study, Review, Challenge, Explore) | `E03` (Study), `E04` (Review), `E08` (Challenge), `E09` (Explore), `E07` (switcher) |
| §5 Mastery System (4 dimensions + FSRS separation) | `CAP-6`, `CAP-8`, `INV-6`, `INV-7` (`E04`, `E05`) |
| §6 Adaptive Learning Goals | `E01` (onboarding inputs), `E06` (dynamic allocation & prioritization) |
| §7 Learning Rings | `CAP-9`, `INV-9` (`E05`) |
| §8 Flexible Streaks | `CAP-9`, `INV-10` (`E05`) |
| §9 Micro-Challenges | `CAP-13` (`E08`); social deferred to `E15` |
| §10 Chinese Explorer | `CAP-14` (`E09`, integrated in `Discover` + link on `Home`) |
| §11 Learning Intelligence | `CAP-11` (`E07`) |
| §12 Upcoming Reviews | `CAP-16` (`E10`) |
| §13 Boss Battles | `CAP-18` (`E11`) |
| §14 Discovery Rewards & Idioms | `CAP-15` (`E09`) |
| §15 Personal Dictionary | `E03` (Phase 1 `My Learning` read-only view), `CAP-19` (`E12` CRUD/notes) |
| §16 Before vs. After Progress | `CAP-17` (`E10`) |
| §17 Learning Collections | `CAP-4`, `CAP-5` (`E02`, `E03`); user-created deferred to `E12` |
| §18 Gamification Economy (XP, Keys) | `CAP-20` (`E13` — deferred, conditional) |
| §19 Dashboard & Progress Analytics | `E05` (core), `E06` (adaptive plan), `E07` (expanded analytics) |
| §20 AI Assistance | `E02` (offline sentence drafting w/ review), `CAP-21` (`E13` runtime deferred) |
| §21 Notifications | `CAP-25` (`E16` — deferred) |
| §22 Navigation & IA | `CAP-2` (`E01` stable 6-section IA) |
| §23 PWA & Product Experience | `CAP-2` (`E01` installable online-first), `CAP-23` (`E14` offline sync) |
| §24 Future Features | `E12`–`E16` + `OQ` backlog |
| §25 MVP Prioritization | Phases 1–5 reflected directly in Epic map |
| §26 Success Metrics | `OKR-1`–`OKR-6` + counter-metrics |
| §27 Open Questions | Tracked below in `OQ-1`–`OQ-10` |
| §28–§30 Inspiration, Differentiators, Guiding Principle | Product framing, Non-goals, Counter-metrics |

---

## Deferred decisions and risks

### Assumptions *(to verify during review)*
- **A-1:** `E16` (Notifications) is placed in Phase 5 for now; can move earlier if desired.
- **A-2:** Audio playback in Phase 1 relies on online HTTP streaming from object storage/CDN (no offline audio caching in Phase 1).
- **A-3:** Phase 1 editorial review workflow (`E02`) can be a lightweight CLI / admin script / seed pipeline rather than a full polished back-office web UI, keeping Phase 1 lean.
- **A-4:** All proposed numeric OKR bands (`OKR-1`–`OKR-6`) are starting drafts awaiting user approval or revision.

### Open Questions (`OQ-N`)

| ID | Question / Unresolved Decision | Owner / Settled In | Needed By |
|---|---|---|---|
| **OQ-1** | Exact mathematical formula, weights, thresholds, and decay rules for 4-dimension `MasteryState` (Recognition, Recall, Context, Controlled Production) and separate `self_graded_recall` | `E05` inception (Product Owner + User) | Before `E05` story slicing |
| **OQ-2** | Exact target vocabulary/sentence count for initial Phase 1 seed (e.g., *當代中文課程* Book 1 Lessons 1–N?) | `E02` inception (User) | Before `E02` story slicing |
| **OQ-3** | Initial Phase 1 audio source for private dev (recorded/sourced textbook audio vs. generated TTS with independent `license_status`) | `E02` inception + Architecture Spine | Before `E02` implementation |
| **OQ-4** | Exact FSRS parameter set / library version (e.g., FSRS v4/v5 defaults) and target retention ratio (commonly `0.90`) | Architecture Spine / `E04` inception | Before `E04` story slicing |
| **OQ-5** | Exact `Learn` / `Practice` / `Remember` daily ring targets scaled by daily time commitment (5–60 min) | `E05` inception (Product Owner + User) | Before `E05` story slicing |
| **OQ-6** | Exact Adaptive Daily Plan algorithm when learners repeatedly finish early, miss days, or exceed planned time (`PRODUCT_SPEC.md` §27 Q6–Q9) | `E06` inception | Phase 2 |
| **OQ-7** | Exact Chinese Explorer stage unlock criteria and revisit rules (`PRODUCT_SPEC.md` §27 Q10–Q11, Q13) | `E09` inception | Phase 3 |
| **OQ-8** | Contemporary idiom selection criteria, categorization, and cultural discovery organization (`PRODUCT_SPEC.md` §27 Q14–Q16) | `E09` inception | Phase 3 |
| **OQ-9** | Whether XP & Keys (`E13`) are truly needed after Phases 1–3 prove retention, and anti-farming rules if adopted | Post-Phase 3 review | Phase 4 |
| **OQ-10** | Legal/licensing path and original content authoring plan for public release (`E14`) | User / Legal before public launch | Phase 5 |
| **OQ-11** | Exact offline sync conflict-resolution rules (append-only `ReviewLog` replay vs. LWW on preferences/selections) | Architecture Spine (documented now) + `E14` inception | Architecture Spine / Phase 5 |
| **OQ-12** | Data export / backup format (e.g., JSON/CSV of user's `ReviewLog` + `MasteryState`) for personal-first safety | `E01` / Architecture Spine | Before Phase 1 launch |

### Initiative-Level Risks

| Risk | Likelihood / Impact | Mitigation |
|---|---|---|
| **Textbook copyright leakage into public mode** | Medium / High | Enforce `INV-2`, `INV-3`, `INV-4` at schema & query layer; separate `private_only` assets/buckets from `licensed_public` / `original_public`. |
| **AI-generated sentence errors entering SRS queue** | High / High | Enforce `INV-1` and `INV-5`: offline authoring only in Phase 1, mandatory human review before `review_status = published`. |
| **FSRS ↔ Mastery drift / double-counting** | Medium / High | Enforce `INV-6`: single append-only `ReviewLog` source of truth feeding independent FSRS and Mastery projectors. |
| **Phase 1 scope creep (pulling Phases 2–4 into MVP)** | High / Medium | Strict epic boundaries in this PRD; 6-tab IA clearly labels deferred sub-features; detailed inception limited to `E01`–`E05`. |
| **Gamification undermining learning integrity** | Medium / Medium | Counter-metrics paired with OKRs; `INV-9` & `INV-10`; XP & Keys explicitly deferred until core learning loop is validated. |
| **CJK typography / mobile PWA audio UX issues** | Medium / Medium | Address in UX System (`DESIGN.md` Traditional Chinese font strategy) and verify early in `E01`/`E03` vertical slice. |
