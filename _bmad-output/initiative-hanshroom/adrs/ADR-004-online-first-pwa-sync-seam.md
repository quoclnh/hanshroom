# ADR-004: Online-First Installable PWA with Future Offline-Sync Seams

- **Status:** Accepted
- **Date:** 2026-12-30
- **Context:** Phase 1 requires an installable, responsive PWA that is online-first, without blocking Phase 5 (`E14`) offline review, audio caching, and background sync.
- **Decision:** Ship Web App Manifest, mobile safe-area layout, and graceful offline error banner in Phase 1 (no complex Service Worker background sync queue yet). Embed two zero-bloat seams now: client-generated UUID `event_id` for idempotent review submission, and `client_created_at` timestamps on `review_logs` to enable ordered deterministic replay in `E14`.
- **Consequences:**
  - *Positive:* Keeps Phase 1 simple, debuggable, and fast to ship while ensuring `E14` requires no breaking DB migrations.
  - *Trade-off:* Learners need connectivity to submit reviews in Phase 1.
