---
title: "hanshroom — Technology Stack Comparison"
artifact: tech-evaluation
status: proposed-for-approval
created: "2026-12-30"
updated: "2026-12-30"
initiative: initiative-hanshroom
---

# hanshroom — Technology Stack Comparison

Evaluated against your stated constraints (no stack assumed up front):
- TypeScript preferred
- Modern React-based frontend preferred
- PostgreSQL preferred
- Managed authentication and database services preferred
- Low-cost / free-tier-friendly MVP
- Avoid unnecessary microservices (modular monolith)
- Maintainability & extensibility over hype
- Avoid unnecessary vendor lock-in
- Ready for future public multi-user scale

## Candidate Stacks Compared

| Dimension | Option A: **Next.js (App Router) + Supabase (Postgres + Auth + Storage)** *(Recommended)* | Option B: **Next.js + Neon Postgres + Clerk + Cloudflare R2** | Option C: **React SPA (Vite PWA) + Hono/Fastify API + Neon Postgres + Better Auth** |
|---|---|---|---|
| **Frontend / PWA** | Next.js + React + TypeScript + Tailwind CSS + `manifest.webmanifest` / Serwist (PWA later) | Next.js + React + TypeScript + Tailwind CSS + Serwist | Vite + React + TypeScript + Tailwind CSS + `vite-plugin-pwa` |
| **Backend Pattern** | Modular monolith via Route Handlers / Server Actions + `src/modules/*` | Same Next.js modular monolith | Separate API server (`api/`) + SPA (`web/`) |
| **Database** | Managed PostgreSQL (Supabase) + Drizzle ORM | Managed PostgreSQL (Neon) + Drizzle ORM | Managed PostgreSQL (Neon) + Drizzle ORM |
| **Auth** | Supabase Auth (Email/OAuth/Magic Link, JWT + optional RLS) | Clerk (excellent DX, polished UI) | Better Auth (self-hosted, zero auth vendor lock-in) |
| **Audio Object Storage** | Supabase Storage (separate `private-audio` & `public-audio` buckets) | Cloudflare R2 (zero egress fees) | Cloudflare R2 / S3-compatible |
| **Free-Tier MVP Cost** | **$0/mo** (Vercel Hobby or Cloudflare/Node host + Supabase Free: 500 MB DB, 50k MAU, 1 GB storage) | **$0/mo** (Vercel + Neon Free + Clerk Free 10k MAU + R2 10 GB) | **$0/mo**–$5/mo (Cloudflare Pages + Fly/Render/Railway + Neon Free) |
| **Vendor Lock-in** | **Low–Medium** (standard Postgres + Drizzle ORM; avoid Supabase-only client queries in domain modules; auth adapter isolated behind `src/modules/auth`) | **Low** on DB/storage, **Medium–High** on Clerk auth (proprietary user/org pricing jump at scale) | **Very Low** (all portable, S3-compatible storage, self-hosted auth) |
| **Operational Complexity** | **Lowest** — 1 repo, 1 web deploy, 1 managed BaaS covering DB + Auth + Storage | **Low–Medium** — 3 separate vendors (Vercel, Neon, Clerk, + R2) | **Medium** — 2 deployables (SPA + API), CORS, cookie/CSRF setup, auth maintenance |
| **Offline Sync Future (`E14`)** | Good (API routes + client IndexedDB outbox + Serwist when Phase 5 starts) | Good (same) | Best (pure SPA + SW natively built for offline-first) |
| **Ecosystem / Agent Readiness** | **Highest** — huge TS/React ecosystem, mature Drizzle + `ts-fsrs` + `next-intl` support | Very High | High |
| **Key Risk** | Supabase free tier pauses after 7 days of inactivity (easy to upgrade to $25/mo Pro when public or keep warm via ping/health check); avoid coupling business logic to Supabase SDK | 4 vendors to manage credentials/billing across; Clerk MAU pricing steeper past free tier | Extra moving parts & auth security responsibility for a personal-first MVP |

## Shared Library Choices (Independent of Hosting Vendor)

| Concern | Recommended Choice | Why |
|---|---|---|
| **ORM / Migrations** | **Drizzle ORM + SQL migrations** | Thin, type-safe SQL-first layer; zero lock-in to Supabase/Neon; supports Postgres constraints, partial indexes, and RLS cleanly. |
| **FSRS Engine** | **`ts-fsrs`** (MIT, TypeScript) | Standard community TS implementation of FSRS (`v4/v5`); deterministic scheduling; zero custom math risk; easily wrapped behind `src/modules/fsrs`. |
| **i18n** | **`next-intl`** (if Next.js) or `i18next` | Type-safe `en` / `vi` catalogs, ICU pluralization, `Intl.RelativeTimeFormat` / `Intl.DateTimeFormat`, clean extension to future locales. |
| **Styling & UI** | **Tailwind CSS + Radix UI / shadcn/ui primitives** | Accessible (WCAG 2.1 AA) unstyled primitives, semantic CSS variables matching `DESIGN.md`, easy dark mode & RTL/CJK safety. |
| **Validation** | **Zod** | Shared runtime schemas for API inputs, content ingestion JSON/CSV validation, and Drizzle payloads. |
| **Testing** | **Vitest** (unit/integration) + **Playwright** (E2E/PWA) | Fast TS-native unit testing for FSRS/Mastery/Content Guards + real browser verification of mobile/desktop flows and Vietnamese text clipping. |
| **Package Manager** | **pnpm** | Fast, strict dependency resolution, clean monorepo workspace support if needed later. |

## Recommendation

**Recommended Stack (Option A, with portable boundaries):**
- **App:** **Next.js (App Router) + React + TypeScript** (modular monolith, single deployable)
- **Data / Auth / Storage:** **Supabase** (Managed PostgreSQL + Auth + Storage with **separate private/public buckets**), accessed through **Drizzle ORM** and a thin **`AuthProvider` interface** so migrating to Neon/RDS/Better Auth or Cloudflare R2 later requires minimal rework.
- **Hosting:** **Vercel** (or any Node/Docker host for zero lock-in)
- **Core Domain Libraries:** `ts-fsrs`, `next-intl`, `zod`, `Tailwind CSS` + Radix primitives, `Vitest`, `Playwright`.

**Why this wins for `hanshroom`:**
1. Fastest path to a maintainable, low-cost ($0/mo MVP) Phase 1 vertical slice with Day-1 managed auth + cloud PostgreSQL + audio storage.
2. Zero microservices overhead — clean internal module boundaries inside one TypeScript repo.
3. Low lock-in where it matters most: PostgreSQL + Drizzle SQL migrations + `ts-fsrs` + standard S3/HTTPS asset URLs + isolated auth adapter.
4. Note the **one material trade-off** to confirm: Supabase Free tier pauses inactive projects after 7 days; when ready for continuous public use, upgrading to Supabase Pro (or moving standard Postgres to Neon/RDS) is seamless because all schema/migrations live in Drizzle SQL.
