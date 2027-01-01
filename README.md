# hanshroom

> Working name — Taiwan Mandarin (Traditional Chinese + Pinyin) Mastery & Adaptive Learning PWA.
> Personal-first, public-ready modular monolith built with Next.js App Router, React, TypeScript, Tailwind CSS, Drizzle ORM, Supabase (PostgreSQL/Auth/Storage), `ts-fsrs`, and `next-intl`.

## Source of Truth & Planning Artifacts

- Original brainstorm (preserved unchanged): [PRODUCT_SPEC.md](./PRODUCT_SPEC.md)
- Initiative PRD, UX (`DESIGN.md` / `EXPERIENCE.md`), Architecture Spine, ADRs, Tech Comparison, and Phase 1 Stories: `_bmad-output/initiative-hanshroom/`

## Initial Learning Defaults (Tunable Product Assumptions)

Centralized in [`src/config/learning-defaults.ts`](./src/config/learning-defaults.ts) — documented starting assumptions, **not** permanent educational truths:

- **FSRS target retention:** `0.90` initially, configurable per user in `user_preferences.fsrs_target_retention`.
- **Four mastery dimensions:** Equal initial weights (`0.25` each) across `recognition`, `recall`, `context`, and `controlled_production`, always stored and displayed **independently** so an aggregate score never conceals weaknesses.
- **Controlled production honesty (`INV-7`):** Cloze and sentence reconstruction count as *controlled production*, never open-ended writing mastery. Self-graded recall is tracked separately.
- **Learning Ring targets:** Conservative initial defaults scaled by `daily_time_minutes` (`5–60 min`).
- **Separate state (`INV-6`):** FSRS scheduling (`fsrs_card_states`) and mastery (`mastery_states`) are separate projections from the immutable append-only `review_logs` table.

## Content Governance & Licensing (`INV-1`–`INV-5`)

- `APP_CONTENT_MODE` defaults to `private`. **Do not** switch to `public` until licensing checks (`OQ-10`) are verified and approved.
- Learner-facing queries and Postgres RLS only serve `review_status = 'published'`.
- Real *當代中文課程*-aligned datasets belong in `data/private-seed/` (gitignored) and are imported exclusively via the isolated offline CLI (`tools/content-pipeline/cli.ts`).
- `public` CI/preview uses only the synthetic original fixture (`src/modules/content/synthetic-fixture.ts`).

## Environment Setup

```bash
cp .env.example .env.local
# Fill in your Supabase development project URL, publishable key (sb_publishable_...), secret key (sb_secret_..., server/CLI only), and DATABASE_URL.
```

> Supabase Free tier is used as an **initial development environment**, not a production reliability guarantee (inactive free projects pause after 7 days).

## Commands

```bash
pnpm install              # Install dependencies
pnpm run dev              # Start local dev server
pnpm run typecheck        # TypeScript strict check
pnpm run lint             # ESLint
pnpm run test             # Vitest unit tests
pnpm run test:e2e         # Playwright E2E tests
pnpm run build            # Production build
pnpm run content:validate # Validate content bundle provenance & review gates
pnpm run db:generate      # Generate Drizzle SQL migrations
pnpm run db:migrate       # Apply Drizzle migrations (apply drizzle/0001_rls_policies.sql after initial schema)
```
