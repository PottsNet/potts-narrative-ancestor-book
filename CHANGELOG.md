# Changelog

## 0.9.0-beta.1 - 2026-12-29

### Added

- Explore up to 20 generations, with the selected person counted as generation 1.
- Discover each visible direct ancestor once using breadth-first traversal, preserving the shortest recorded path and avoiding duplicate expansion and ancestry cycles.
- Divide large selections into volumes of up to 128 direct-line people (2,048 total maximum); clearly label and separately export each volume. No incomplete book is silently generated when the cap is exceeded.
- Opt-in summaries of visible recorded siblings of ancestors, deduplicated across all volumes (up to 1,024 siblings). The summaries list names and visible birth/death years, not full collateral narratives.
- Verify on actual webtrees 2.2.7 and 2.2.8 with synthetic deep, cyclic, collapsed, wide and private pedigrees. This is an opt-in beta; the stable update feed remains 0.8.4.

## 0.8.4 - 2026-12-29

### Fixed

- Apply webtrees record, fact and linked-record visibility controls consistently in ancestor books, person search and HTML exports.
- Enforce the configured module access level for direct requests.
- Verify guest and administrator behaviour with synthetic records on webtrees 2.2.7 and 2.2.8.

### Changed

- Keep the existing ten-generation limit; larger books need separate performance testing.

## 0.8.3 - 2026-07-06

### Fixed

- Fixed GEDCOM `FROM ... TO ...` date spans so they read naturally in narrative leads.
- Combined multiple religion (`RELI`) facts into a single sentence instead of repeating the same sentence structure.
- Hid broken Unicode replacement characters from place-name segments so corrupted foreign locations do not show the `�` glyph in the book.
- Corrected invalid regular-expression word-boundary characters in internal text cleanup rules.

### Changed

- Restored the intended maximum generation depth to 10 generations in the code and page controls.
- Updated public version metadata and release documentation for v0.8.3.

## 0.8.1 - 2026-07-05

### Release readiness

- Added public GitHub metadata for version checks via `customModuleLatestVersionUrl()`.
- Updated the support URL to the public GitHub repository.
- Removed AI attribution from the public module author field.
- Updated the README for public release, manual installation and Custom Module Manager readiness.
- Added a GPL licence file.
- Added a GitHub Actions release-packaging workflow.
- Tidied public-facing wording in the module interface.

## 0.8.0

- Current module version supplied for GitHub/public-release preparation.
- Includes personalised introduction and conclusion options.
- Includes reader-friendly generation headings such as **Your Parents**, **Your Grandparents** and **Your Great-grandparents**.
- Includes HTML download support for opening the book in Microsoft Word.

## 0.7.0

- Added optional introduction and conclusion sections.
- Introduction/conclusion can be personalised, generic or turned off.
- Replaced generation headings such as **Generation 2** with reader-friendly headings.
- Updated the table of contents and downloaded HTML to use the new section names.

## 0.6.2

- Improved place wording for street addresses, schools, churches, hospitals and cemeteries.
- Shortened state-only place names where appropriate.
- Improved school, education, occupation, community service, medal and newspaper item wording.
- Hid personal additional-note blocks unless Research detail is selected.
- Avoided empty occupation facts and unknown-spouse marriage wording.

## 0.6.1

- Improved place shortening while retaining context for important locations.
- Improved migration wording.
- Suppressed empty death facts.
- Improved placement of children with no birth date.
- Improved religious affiliation, house fire, missing-child, conviction, disciplinary and family photograph wording.
- Filtered more source-only notes from the narrative.

## 0.6.0

- Added Summary, Detailed and Research story-detail modes.
- Fixed grammar and improved natural wording across event types.
- Cleaned GEDCOM note continuation markers.
- Normalised full month names.
- Filtered minor legal/source-style items from Detailed mode while retaining them in Research mode.
