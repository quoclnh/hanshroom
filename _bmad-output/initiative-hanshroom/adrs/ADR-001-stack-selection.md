# ADR-001: Stack Selection — Next.js Modular Monolith + Supabase Postgres/Auth/Storage + Drizzle ORM

- **Status:** Proposed (awaiting user approval in consolidated package)
- **Date:** 2026-12-30
- **Context:** `hanshroom` needs a TypeScript + React + PostgreSQL stack with managed auth/DB, $0/mo MVP cost, no microservices, low vendor lock-in, and path to public multi-user launch. See [tech-stack-comparison.md](file:///c:/Users/Khanh/Repositories/hanshroom/_bmad-output/initiative-hanshroom/tech-stack-comparison.md).
- **Decision:** Use **Next.js (App Router) + React + TypeScript + Tailwind CSS** as a single modular monolith, backed by **Supabase** (Managed PostgreSQL, Auth, Storage with separate private/public buckets), **Drizzle ORM** for vendor-neutral SQL migrations, **`ts-fsrs`**, **`next-intl`**, and **`zod`**.
- **Consequences:**
  - *Positive:* $0/mo MVP, Day-1 managed auth + Postgres + storage, single deployable, strong ecosystem/agent compatibility, minimal lock-in on schema/domain logic.
  - *Trade-off:* Supabase Free tier pauses after 7 days of inactivity; upgrade to paid tier or move standard Postgres to Neon/RDS when public. Keep auth calls behind `AuthProvider` adapter.
