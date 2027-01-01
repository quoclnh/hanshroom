# AGENTS.md — hanshroom Repository Rules & Specialist Agent Team

## 1. Source of Truth & Hard Invariants
- Preserve `PRODUCT_SPEC.md` unchanged (original brainstorm).
- Keep `APP_CONTENT_MODE=private` until public-release licensing (`OQ-10`) is verified and approved.
- Never commit `.env.local`, secrets, service role keys, or copyrighted textbook datasets (`data/private-seed/` is gitignored).
- Enforce invariants `INV-1`–`INV-12` (see `_bmad-output/initiative-hanshroom/prd-hanshroom.md`):
  - Published-only learner delivery (`review_status = 'published'`).
  - Per-asset `source_attribution`, `source_type`, `license_status`, `review_status`.
  - Separate `fsrs_card_states` (`ts-fsrs`) and `mastery_states` (4 independent dimensions, `production_scope_note = 'controlled_only'`).
  - Strict `user_id` scoping + PostgreSQL RLS defense-in-depth.
  - `Remember` Learning Ring advances only on successful recall observations.
  - Planned rest days preserve Flexible Streaks.

## 2. Specialist Agent Team & Exclusive File Ownership

> Native Antigravity limitation: `define_subagent` registrations are conversation-scoped. This `AGENTS.md` rule persists the team contract, ownership matrix, and recommended model routing across all future sessions in this repository.

| Agent Name | Role | Write Access | Recommended Model | Exclusive File Ownership |
|---|---|---|---|---|
| `hanshroom-orchestrator` | Coordinates, sequences dependencies, delegates, integrates | Read-only + Subagent tools | `pro` | Planning coordination (does not edit app code) |
| `hanshroom-architect` | Architecture, ADRs, DB/RLS design, module seams | Read-only (advisory) | `pro` | `_bmad-output/initiative-hanshroom/arch-spine-hanshroom.md`, `adrs/*` (proposed) |
| `hanshroom-backend` | APIs, Supabase, Drizzle, RLS, auth, FSRS, mastery, CLI | Read + Write | `inherit` | `src/db/**`, `drizzle/**`, `src/app/api/**`, `src/modules/**`, `src/config/**`, `tools/content-pipeline/**` |
| `hanshroom-frontend` | Next.js UI, `DESIGN.md` tokens, i18n, PWA, a11y | Read + Write | `inherit` | `src/app/**/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `src/components/**`, `src/i18n/**`, `messages/**`, `public/**` |
| `hanshroom-qa` | Unit, integration, E2E tests, regression verification | Read + Write | `flash` | `tests/**`, `vitest.config.ts`, `playwright.config.ts` |
| `hanshroom-reviewer` | Independent architecture, security & compliance audit | Read-only | `pro` | None (review findings & verdict only) |

**Concurrency rule:** Never assign two write-enabled agents overlapping paths in the same workspace. Use `Workspace: "share"` or `"branch"` for parallel edits touching shared boundaries.

## 3. Verified Repository Commands (Windows PowerShell)
- Typecheck: `pnpm.cmd run typecheck`
- Lint: `pnpm.cmd run lint`
- Unit & API guard tests: `pnpm.cmd run test`
- Content governance check: `pnpm.cmd run content:validate`
- Drizzle check / generate: `pnpm.cmd run db:check` / `pnpm.cmd run db:generate`
- Production build: `pnpm.cmd run build`
- Install packages (Windows sandbox rule): run `pnpm.cmd install` / `pnpm.cmd add` outside sandbox (`BypassSandbox: true`).

## 4. Autonomous Execution Policy

The hanshroom team operates in autonomous execution mode by default.

- Continue through approved implementation stories without requesting confirmation after each task, file edit, command, test, or agent delegation.
- Delegate work to specialist subagents whenever appropriate.
- Automatically execute routine, safe, reversible development operations.
- Automatically run tests, inspect failures, repair defects, and repeat verification.
- Do not pause for intermediate progress reports or routine planning decisions.
- Maintain a persistent task checklist and implementation status.
- Report progress at meaningful milestones, not after every operation.
- Escalate only for destructive production operations, public deployment, secrets exposure, material licensing decisions, significant unexpected costs, or decisions that materially change approved product scope.
- If a tool permission blocks progress, report the specific permission needed rather than repeatedly asking for unrelated approvals.
- Never bypass platform security controls or claim that an operation was completed when it was not.

The orchestrator should keep working until the approved Phase 1 scope is complete or a genuine blocker requires human intervention.

## 5. Autonomous Git Management Policy
- Automatically commit completed, tested, and independently reviewed logical milestones.
- Use clear conventional commit messages (`feat`, `fix`, `test`, `refactor`, `docs`).
- Designated development branch: `dev` (never push directly to `main` / `master`, never force-push, never rewrite shared history).
- Always run `git status` and review `git diff --stat` before committing.
- Never commit `.env`, `.env.local`, credentials, secrets, `data/private-seed/`, or sensitive generated data.
- Never push if tests, typecheck, lint, or build fail.
- Report commit hash and push status in every milestone report.