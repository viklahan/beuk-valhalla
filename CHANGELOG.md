# Changelog

All notable changes to Beuk Valhalla are documented in this file.

## [1.2.0] — Files from the Wild (Producer Profiles)

### Added
- **Producer profiles (`--producer <list|all>`):** 10 producer dialects representing real-world authoring tool exports while keeping the default `reference` profile 100% byte-identical to Valhalla v1.1.0 (`db42335`):
  - `reference` (default — frozen v1.1.0 baseline across all 7 formats)
  - `pages-observed` (alias: `pages`) — exact reproduction of the 2026-12-08 regression file using strictly the four observed paragraph styles (`Default`, `Body`, `Heading` with `outlineLvl="0"`, `TOC 1`, plus footnote styles only when footnotes are present), sub-headings in plain `Body`, plain `Body` title page + fictional contact block, Dedication, typed `TOC 1` with glued roman/arabic page numerals, empty page-break paragraphs, Preface + back matter under `"Heading"`, and omitted `docProps/app.xml`
  - `word-win`, `word-mac`, `google-docs`, `libreoffice`, `custom-styles`, `scrivener-compile`, `hand-formatted`, `typed-only` (spec-valid formats; real-app behaviour marked **UNVERIFIED** until calibrated under `calibration/<app>/`)
- **Combinable structural trap catalogue (`--trap <list>`):** 9 traps (`typed-toc-page-numbers`, `preface-first`, `contact-block-on-title-page`, `backslash-in-title`, `afterword-and-glossary`, `empty-paragraph-spacing`, `heading-without-text`, `toc-field-not-updated`, `no-structure-signals`) combinable with any producer profile.
- **Manifest schema `1.2.0` structural truth:** Added `producer`, `traps`, `expectedSections` (using Beuk's exact section vocabulary: `titlepage`, `dedication`, `toc`, `preface`, `foreword`, `prologue`, `chapter`, `epilogue`, `acknowledgments`, `appendix`, and `unknown` with heading title for unmapped sections), `expectedChapterCount`, `structureSignals`, and `expectedBehaviour` (`"import-structured"` | `"warn"`).
- **CLI updates:** Added `--producer`, `--trap`, `valhalla list-producers`, `valhalla list-traps`, and `<out>/<lang>/<producer>/*` directory output layout with unified `SHA256SUMS`.
- **Calibration harness:** Added `calibration/README.md`, `src/engine/calibrationFingerprint.ts`, `scripts/calibrate.ts`, and `npm run calibrate`.
- **Provenance documentation:** Added `docs/producers.md` separating spec-valid XML/syntax from `Observed` vs `UNVERIFIED` app behaviour.
- **Local API & Studio UI:** Added `GET /api/v1/producers`, `producer`/`producers`/`traps` support on `POST /api/v1/manuscript/export`, and Producer/Trap controls + Structure Truth manifest inspector tab within Beuk's Paper / Candlelight UI.

## [1.1.0] — Single-Space Prose Normalization & Beuk Look

- Added `src/engine/spacing.ts` and `tests/spacing.test.ts` so every prose format and the manifest canonical text carry exactly one U+0020 space between words (preserving monospace field-report alignment and math spacing).
- Added Beuk's Paper (default) and Candlelight themes (`src/theme.ts`), `BeukMark`, and self-hosted Literata / Karla / IBM Plex Mono fonts.

## [1.0.0] — Deterministic Test-Corpus Generator

- Reshaped Beuk Valhalla into a localhost-only, zero-network deterministic test-corpus generator covering 58 languages, 7 formats (`docx`, `rtf`, `odt`, `html`, `md`, `txt`, `epub`), ground-truth `manifest.json`, CLI (`valhalla generate`, `valhalla list-languages`), and local API.
