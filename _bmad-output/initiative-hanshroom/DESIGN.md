---
title: "hanshroom — DESIGN.md"
artifact: design-system
status: draft-for-approval
created: "2026-12-30"
updated: "2026-12-30"
initiative: initiative-hanshroom
working_name: true
---

# hanshroom — Visual Design System (`DESIGN.md`)

> Stack-agnostic visual tokens, Traditional Chinese typography rules, accessibility floor, and shared UI primitives. Designed for calm, focused, long-term Taiwan Mandarin learning—never noisy gamification.

## 1. Aesthetic Direction & Mood

- **Character:** Simple, playful, friendly, modern **glassmorphism with smooth motion** — updated 2026-12-31 to match the user's visual reference direction: soft pearl ambient canvas, deep indigo-violet hero gradient with subtle concentric orbital rings, frosted translucent glass cards & floating bottom pill nav, soft pastel stat tiles, chunky rounded corners (`24–32px`), and calm springy animations (disabled under `prefers-reduced-motion`).
- **Core rule:** *Friendly energy without gamification clutter.* No fake XP/Keys before Phase 4 (`CAP-20`); Traditional Chinese glyphs (`lang="zh-Hant-TW"`), Pinyin tones, 4D mastery, and Learning Rings stay effortlessly legible.
- **Light & dark parity:** Ship airy pearl-glass light mode as default and midnight-indigo glass dark mode from Day 1 using semantic CSS variables.

## 2. Color Tokens (Semantic)

| Token | Light Mode | Dark Mode | Purpose |
|---|---|---|---|
| `--surface-canvas` | `#FAF8F4` | `#121417` | App background (warm paper / low-glare ink) |
| `--surface-card` | `#FFFFFF` | `#1A1D22` | Cards, study flashcards, bottom sheets |
| `--surface-subtle` | `#F1EDE5` | `#23272E` | Inputs, secondary pills, inactive tabs |
| `--border-subtle` | `#E3DDD2` | `#2E333C` | Hairline dividers and card outlines |
| `--text-primary` | `#1C1B18` | `#F2EFE9` | Chinese characters, headings, body copy |
| `--text-secondary` | `#5E5A52` | `#B0AAA0` | Translations, labels, metadata |
| `--text-muted` | `#7E7970` | `#847F76` | Hints, disabled text, deferred markers |
| `--accent-primary` | `#1F6E6C` | `#4DB6B2` | Primary CTAs, active nav, focus ring (deep jade-teal) |
| `--accent-primary-hover` | `#185755` | `#6CC7C4` | Hover/pressed state |
| `--ring-learn` | `#2E8B7A` | `#4FC0AC` | **Learn** Ring (new items discovered/studied) |
| `--ring-practice` | `#D9822B` | `#F0A352` | **Practice** Ring (reviews/exercises completed) |
| `--ring-remember` | `#3B6EC2` | `#6E9BE8` | **Remember** Ring (successful recall/retention only) |
| `--status-success` | `#2B7A4B` | `#5AC484` | Correct answer, published badge, streak preserved |
| `--status-warning` | `#B86B14` | `#E5A24B` | Due soon, controlled-production caveat, rest day |
| `--status-error` | `#B83A3A` | `#E56B6B` | Incorrect answer, lapse, validation error |
| `--status-info` | `#3563A8` | `#6B9CE0` | Informational callouts, upcoming reviews |

**Tone colors (optional subtle toggle for Pinyin/Hanzi):**
- Tone 1 (flat): `#C2413B` / Tone 2 (rising): `#2B7A4B` / Tone 3 (dipping): `#2C62B5` / Tone 4 (falling): `#7B4B9E` / Neutral: `#7E7970`.
- **Accessibility rule:** Never rely on tone color alone—tone diacritics in Pinyin (`mā`, `má`, `mǎ`, `mà`, `ma`) must always remain visible.

## 3. Typography & Traditional Chinese Rules

- **Primary Hanzi stack (Taiwan glyph standards):**
  `"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "Heiti TC", sans-serif`
  - *Rule:* Explicitly set `lang="zh-Hant-TW"` on Chinese text containers so browsers pick Traditional Taiwan glyph variants (e.g., 骨, 次, 說, 真).
- **UI & Latin/Vietnamese stack (full diacritic support):**
  `"Inter", "Be Vietnam Pro", system-ui, -apple-system, sans-serif`
  - *Rule:* Verify Vietnamese stacked diacritics (`ệ`, `ộ`, `ữ`, `ằ`) render without clipping at all line heights.
- **Pinyin stack:** Same UI font with `font-variant-numeric: tabular-nums` where alignment matters; generous `line-height: 1.4` so macron/caron marks never clip.
- **Type scale:**
  - Study Hero Hanzi: `clamp(2.5rem, 6vw, 4rem)`, weight `500`, `line-height: 1.25`, letter-spacing `0.04em`.
  - Sentence Hanzi: `clamp(1.375rem, 3vw, 1.75rem)`, weight `400`, `line-height: 1.65` (extra breathing room for reading comprehension).
  - Page Heading (`h1`): `1.5rem` (24px), weight `600`, `line-height: 1.3`.
  - Section Heading (`h2`): `1.125rem` (18px), weight `600`, `line-height: 1.35`.
  - Body / Translation: `0.9375rem`–`1rem` (15–16px), `line-height: 1.55`.
  - Caption / Metadata / Badge: `0.75rem`–`0.8125rem` (12–13px), minimum floor `12px`.

## 4. Spacing, Layout & Responsive Breakpoints

- **Spacing scale:** 4px base (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64`).
- **Corner radii:** Cards `16px`, Inputs/Buttons `12px`, Pills/Badges `999px`.
- **Elevation:** Soft hairline border (`1px solid var(--border-subtle)`) + subtle shadow only on floating sheets/modals.
- **Breakpoints:**
  - Mobile (`< 768px`): Single column, `16px` horizontal padding, fixed bottom tab bar (safe-area inset aware for installed PWA).
  - Tablet (`768px–1023px`): Centered content column (`max-width: 720px`) or 2-column grid for collection cards.
  - Desktop (`>= 1024px`): Left sidebar nav (`240px`) + centered reading/workspace column (`max-width: 960px`; focused Study/Review mode narrows to `max-width: 680px`).

## 5. Motion & Micro-interactions

- Respect `prefers-reduced-motion: reduce` globally (disable ring sweeps/card flips when enabled).
- **Duration:** Quick feedback `150ms`, card/sheet transitions `220ms`, Learning Ring progress sweep `450ms ease-out`.
- **Restraint:** Zero confetti storms, bouncing mascots, or slot-machine reward animations. Completion moments use a calm ring-close pulse + concise outcome summary.

## 6. Core Shared Primitives

1. **LearningRingGroup:** 3 concentric SVG rings (`Learn`, `Practice`, `Remember`) with numeric/accessible text labels alongside arcs (`aria-label` + visible legend — never color-only).
2. **VocabCard:** Displays Traditional Chinese (`lang="zh-Hant-TW"`), optional Pinyin toggle, EN/VI meaning (per active UI locale with optional secondary meaning), audio playback button, and mastery dimension chips.
3. **MasteryDimensionBar:** Compact 4-segment indicator for `Recognition`, `Recall`, `Context`, and `Controlled Production` (clearly styled with label distinction so controlled production is never confused with open-ended production).
4. **AudioPlayButton:** Large touch target (`>= 44x44px`), clear idle/loading/playing/error states, optional slow-playback (`0.8x`) toggle, keyboard shortcut (`R` on desktop).
5. **DueBadge:** Minimal numeric pill on `Practice` nav tab and `Home` Today's Plan (`due > 0`), muted when `0`.
6. **ProvenanceTag (dev/curator/transparent mode):** Compact subtle label (`當代中文課程 · L1`, `Original`, `AI-reviewed`).
7. **DeferredBadge:** Subtle muted pill (`Coming in Phase 2/3/4`) used in `Discover`/`Progress`/`Settings` so the 6-tab IA stays stable without broken links.

## 7. Accessibility Floor (WCAG 2.1 AA)

- Minimum contrast: `4.5:1` for body/secondary text, `3:1` for large text (`>= 18px` bold / `>= 24px`) and UI icons/rings.
- Minimum touch target: `44px × 44px` on all interactive controls (mobile PWA).
- Full keyboard navigation: visible `:focus-visible` ring (`2px solid var(--accent-primary)`), Space/Enter to flip/reveal, `1–4` for FSRS rating, `R` for audio replay.
- Screen reader support: semantic landmarks (`nav`, `main`, `header`), `lang="zh-Hant-TW"` on Chinese segments, `aria-live="polite"` for answer feedback and audio errors.
