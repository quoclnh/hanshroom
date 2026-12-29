# ADR-005: Extensible EN/VI i18n & Traditional Chinese Typography

- **Status:** Accepted
- **Date:** 2026-12-30
- **Context:** UI must support English and Vietnamese from Day 1 with clean extensibility. Primary learning script is Traditional Chinese (`zh-Hant-TW`) with Pinyin only (no Zhuyin/Bopomofo in Phase 1).
- **Decision:** Use structured message catalogs (`messages/en.json`, `messages/vi.json`) via `next-intl` with zero hardcoded UI prose; store localized content glosses/translations in normalized tables (`vocabulary_glosses`, `sentence_translations`) keyed by `locale`; mark all Chinese text elements with `lang="zh-Hant-TW"` and Taiwan-standard font fallbacks (`Noto Sans TC`, `PingFang TC`, `Microsoft JhengHei`).
- **Consequences:**
  - *Positive:* Adding a future locale (e.g., Japanese, Korean) or pronunciation system (e.g., Zhuyin) requires additive columns/files, not refactoring components.
  - *Trade-off:* Must verify Vietnamese diacritic rendering and longer string wrapping in Playwright tests from Phase 1.
