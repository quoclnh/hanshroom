# ADR-002: Separate FSRS Scheduling State and Four-Dimension Mastery via Append-Only `ReviewLog`

- **Status:** Accepted (implements `INV-6`, `INV-7`, `INV-9`)
- **Date:** 2026-12-30
- **Context:** `PRODUCT_SPEC.md` §5.4 requires FSRS (*when to review*) and Mastery (*what the learner can actually do*) to have separate responsibilities. Collapsing them causes drift, inflated mastery, and inability to recompute scores when Phase 2–4 analytics or Phase 5 offline replay arrive.
- **Decision:** Treat `review_logs` as an immutable append-only event table (with client-generated UUID `event_id` and `client_created_at`). Maintain `fsrs_card_states` (via `ts-fsrs`) and `mastery_states` (4 independent dimensions: `recognition`, `recall`, `context`, `controlled_production`, plus separate `self_graded_recall` counters) as distinct tables projected transactionally from `review_logs`.
- **Consequences:**
  - *Positive:* Zero state conflation, full auditability for `OKR-1`/`OKR-2`, effortless deterministic replay for future offline sync (`E14`) and mastery formula tuning (`E05`).
  - *Trade-off:* Slightly more schema and projector unit tests up front, justified as a core product differentiator.
