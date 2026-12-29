# ADR-003: Content Governance & Per-Asset License Isolation

- **Status:** Accepted (implements `INV-1`–`INV-5`)
- **Date:** 2026-12-30
- **Context:** Private development uses vocabulary aligned with *當代中文課程* plus offline AI-generated example sentences. Public distribution cannot assume textbook vocabulary, definitions, examples, and audio share identical permissions.
- **Decision:**
  1. Isolate ingestion, AI drafting, and human review in `tools/content-pipeline` (CLI/scripts, never imported by learner runtime).
  2. Attach `source_attribution`, `source_type`, `license_status`, and `review_status` **independently** to `vocabulary_items`, `vocabulary_glosses`, `sentence_items`, `sentence_translations`, `collections`, and `media_assets`.
  3. Enforce `review_status = 'published'` (and exclude `private_only` when `APP_CONTENT_MODE = 'public'`) in both the content repository query layer and Postgres RLS.
  4. Store `private_only` audio in a private bucket served only via short-lived signed URLs, separate from public assets.
- **Consequences:**
  - *Positive:* Safe private-to-public migration path (`E14`), zero accidental leakage of unreviewed AI content or copyrighted assets.
  - *Trade-off:* Additional metadata columns during seeding, mitigated by Zod defaults and pipeline validators.
