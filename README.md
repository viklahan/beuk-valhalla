# Beuk Valhalla

**Beuk Valhalla** is a local-only, deterministic test-corpus generator for **Beuk**, a browser typesetting studio that imports Word (`.docx`), RTF (`.rtf`), OpenDocument (`.odt`), HTML (`.html`), Markdown (`.md`), plain text (`.txt`), EPUB (`.epub`), and PDF.

Valhalla does one job: for any requested language, size, and seed, it generates:

1. **The book in every supported format** (`.docx`, `.rtf`, `.odt`, `.html`, `.md`, `.txt`, `.epub`, plus embedded/linked archival plates), and
2. **The ground-truth manifest (`manifest.json`)** describing every section, word, footnote, table, nested table, list, image, scene break, inline emphasis run, equation, Unicode normalization specimen, expected per-format limitation, and SHA-256 digest.

Beuk's importer test suite imports Valhalla's books and asserts against `manifest.json` that nothing is lost, added, or moved across formats or scripts.

---

## Guarantees & Disclosure

- **Local-only, zero outbound network calls**: Valhalla runs only on a developer workstation or in CI. It makes no external HTTP, AI, font, or telemetry requests. The local HTTP API binds exclusively to `127.0.0.1`.
- **Machine-written text, no copyrighted material**: All prose across all 58 languages is machine-generated specimen text built from the original *Meridian Archives* series canon (`CANON.md`). No third-party or copyrighted texts are included.
- **Fictional ISBNs**: Every ISBN in emitted books and manifests (e.g. `978-0-998812-42-7`) is fictional and explicitly marked with `"isFictionalIsbn": true` in `manifest.json`.
- **Deterministic output**: Identical inputs (`lang`, `size`, `seed`, `volume`, `formats`, feature flags, generator version) produce byte-identical files and identical SHA-256 hashes on every run and across machines.

---

## Quick Start

### 1. CLI (scripts & CI — no browser required)

```bash
# List all 58 supported languages, 10 producer profiles, and 9 structural traps
npx valhalla list-languages
npx valhalla list-producers
npx valhalla list-traps

# Generate small test books for Arabic, Hindi, and Japanese (default producer: reference)
npx valhalla generate --lang ar,hi,ja --size small --seed 42 --out ./corpus

# Reproduce the 2026-12-08 regression file (suspected Pages; 4 observed paragraph styles)
npx valhalla generate --lang en --size small --producer pages-observed --out ./corpus

# Generate a producer matrix with combinable traps
npx valhalla generate --lang en,mr --size small --producer reference,pages-observed,word-win --trap toc-field-not-updated,backslash-in-title --out ./corpus

# Generate a full-length (~55,000-word) English stress book
npx valhalla generate --lang en --size full --seed 42 --out ./corpus

# Generate all 58 languages at small size (under 40 MB total)
npx valhalla generate --lang all --size small --seed 42 --out ./corpus-all
```

*(In a local checkout without installing globally, `npm run valhalla -- ...` or `npx tsx src/cli/index.ts ...` runs the exact same CLI.)*

#### CLI options for `generate`

| Flag | Default | Description |
| --- | --- | --- |
| `--lang <codes\|all>` | *(required)* | Comma-separated language codes (e.g. `en,ar,hi,ja`) or `all` (all 58 languages). |
| `--producer <list\|all>` | `reference` | Comma-separated producer profile IDs (alias `pages` → `pages-observed`) or `all` (all 10 profiles). See [`docs/producers.md`](docs/producers.md). |
| `--trap <list>` | *(none)* | Comma-separated structural traps to combine with the chosen producer profile(s). |
| `--size <small\|full>` | `small` | Corpus size preset (see [Sizes](#sizes)). |
| `--seed <int>` | `42` | Deterministic integer seed controlling PRNG offsets. |
| `--volume <1\|2\|3>` | `1` | Meridian Archives trilogy volume. |
| `--formats <list>` | `docx,rtf,odt,html,md,txt,epub` | Comma-separated subset of formats to emit. |
| `--out <dir>` | `./corpus` | Output directory. Writes `<out>/<lang>/<producer>/*` and `<out>/SHA256SUMS`. |
| `--no-plates` | off | Omit archival raster plates. |
| `--no-footnotes` | off | Omit footnotes. |
| `--no-nested-tables` | off | Omit complex and nested tables. |
| `--no-lists` | off | Omit multi-level custom-marker lists. |
| `--no-equations` | off | Omit equations, bibliography, and index apparatus. |
| `--no-drop-caps` | off | Omit drop caps. |

---

### 2. Local Web UI & Localhost API

Start the local server (binds to `127.0.0.1:3000` by default):

```bash
npm run dev
```

Open `http://127.0.0.1:3000` to pick languages, size, seed, and feature flags, generate a corpus bundle, download the deterministic ZIP, run the canon self-check, and inspect `manifest.json`.

#### Local HTTP API (`127.0.0.1` only, no auth)

| Method & Path | Description |
| --- | --- |
| `GET /healthz` | Local liveness probe. |
| `GET /api/v1/languages` | Lists all 58 language packs with BCP-47 tags, scripts, regions, and text direction. |
| `GET /api/v1/producers` | Lists all 10 producer profiles (with provenance) and all 9 structural traps. |
| `GET /api/v1/series` | Returns the Meridian Archives 3-volume canon metadata (`isFictionalIsbn: true`). |
| `POST /api/v1/manuscript/export` | Generates one or more books deterministically for selected `languages`, `producer`/`producers`, and `traps`. Set `"responseType": "json"` for inline manifest + file checksums (stored in memory for `GET /api/v1/manifest/:id`), or `"responseType": "zip"` for a deterministic ZIP download. |
| `GET /api/v1/manifest/:id` | Retrieves a previously generated manifest record by ID. |
| `POST /api/v1/editorial/canon-validate` | Deterministic self-check validating that a generated book agrees with `CANON.md` (birth years, timeline dates, character ages). |
| `GET /api/v1/openapi.json` | Machine-readable OpenAPI 3.1 specification for the local API. |

---

## Producer Profiles, Traps & Calibration (v1.2.0)

Real manuscripts arrive in the idioms of specific authoring tools (generic `"Heading"` styles with `outlineLvl="0"`, inherited custom styles, direct-formatted drafts, typed TOCs with glued page numbers, stale Word TOC fields, etc.).

- **`--producer reference`** (the default) stays **100% byte-identical** to Valhalla v1.1.0 (`db42335`) across all 7 formats.
- **`--producer pages-observed`** (alias `pages`) reproduces the 2026-12-08 regression file with strictly its four observed paragraph styles (`Default`, `Body`, `Heading` with `outlineLvl="0"`, `TOC 1`, plus footnote styles only when footnotes are present), sub-headings in plain `Body`, and omitted `docProps/app.xml`.
- **8 additional first-wave profiles** (`word-win`, `word-mac`, `google-docs`, `libreoffice`, `custom-styles`, `scrivener-compile`, `hand-formatted`, `typed-only`) emit spec-valid syntax, with real-application behaviour explicitly marked **`UNVERIFIED`** until calibrated against real exports placed in `calibration/<app>/` via `npm run calibrate`.
- See **[`docs/producers.md`](docs/producers.md)** for full per-profile provenance and **[`calibration/README.md`](calibration/README.md)** for the calibration workflow.

---

## Sizes

| Size | Target Length | Contents |
| --- | --- | --- |
| `small` | ~3,000–5,000 words per language | Front Matter, 2 narrative chapters, and Appendix B (Script & Normalization Stress Matrix). Includes **every** structural feature at least once: headings, footnotes, nested tables, multi-level lists with custom markers, 1 compact archival plate, scene breaks, bold, italic, small caps, superscript, subscript, an RTL run inside an LTR paragraph and an LTR run inside an RTL paragraph, an equation, and an explicit NFC/NFD normalization pair. All 58 languages at `small` total under 40 MB. |
| `full` | ~55,000+ words per language | Complete 12-chapter Meridian Archives volume with Front Matter, Appendices A–C, Bibliography, Index, 100+ footnotes, nested tables, 4-level lists, and all 5 full-resolution archival plates. |

---

## Language Coverage (58 Languages)

- **27 European languages**: `en`, `de`, `fr`, `es`, `pt`, `el`, `ru`, `it`, `nl`, `pl`, `sv`, `da`, `nb`, `fi`, `cs`, `hu`, `ro`, `uk`, `bg`, `hr`, `sk`, `sl`, `lt`, `lv`, `et`, `ca`, `ga`.
- **22 Eighth Schedule Indian languages**: `hi`, `mr`, `bn`, `ta`, `te`, `kn`, `ml`, `gu`, `pa`, `or`, `as`, `ur`, `sa`, `ks`, `sd`, `ne`, `kok`, `mai`, `doi`, `brx`, `mni`, `sat`.
- **9 Asian & Middle Eastern languages**: `zh`, `zh-tw`, `ja`, `ko`, `vi`, `th`, `ar`, `he`, `fa`.

**How the prose is made, honestly.** Every pack writes in its own language and script, but two different ways:

- **Hand-written packs (19):** `en`, `de`, `fr`, `es`, `pt`, `ru`, `el`, `ar`, `he`, `fa`, `hi`, `mr`, `bn`, `ja`, `ko`, `zh`, `zh-tw`, `th`, `vi`. Whole sentences, written per language.
- **Template-built packs (39):** the other 20 European (`src/engine/europeanBlueprints*.ts`) and 19 Indian (`src/engine/indianBlueprints*.ts`) languages. Their sentences are assembled from per-language phrases, so the words and script are real but **the grammar is not guaranteed**: a fixed verb phrase is joined to nouns of any gender (checked 2026-12-03: wrong agreement in Czech, Slovak, Croatian, Slovenian and Polish openings, e.g. cs "zapečetěná kurýrní obálka bylo položeno"). That's fine for what Valhalla is for (testing that an importer keeps every character, word, note and run), and wrong for anything a reader would see.

Every pack includes targeted script-stress specimens in Appendix B: Indic conjuncts and matras, Arabic/Persian/Urdu contextual joining and bidi marks, Hebrew niqqud, unspaced Thai, CJK punctuation and full-width forms, Vietnamese stacked diacritics, explicit cross-directional bidi paragraphs, and an NFC vs. NFD combining-mark specimen pair (`e\u0301` vs `\u00e9`, etc.) tracked in `manifest.json`.

---

## Determinism

Valhalla achieves byte-for-byte reproducibility by eliminating every source of runtime variance:

- Seeded Mulberry32 PRNG (`src/engine/determinism.ts`) replaces `Math.random()`.
- No `Date.now()` or local timezone formatting enters any emitted file or manifest.
- ZIP containers (`.docx`, `.odt`, `.epub`, and bundle `.zip`) sort all entries lexicographically in POSIX path order (except ODT/EPUB `mimetype`, which is always entry 0 stored uncompressed per ODF/EPUB specs), pin every entry timestamp to `2025-01-01T00:00:00Z`, and force UNIX platform metadata.
- Internal document timestamps (`docProps/core.xml`, `meta.xml`, `OEBPS/content.opf` `dcterms:modified`) are pinned to `2025-01-01T00:00:00Z`.
- All numeric formatting avoids locale-dependent `toLocaleString()`.

---

## Ground-Truth Manifest (`manifest.json`)

Every generated book directory contains a `manifest.json` alongside its exported files. See **[`docs/MANIFEST.md`](docs/MANIFEST.md)** for the full field-by-field schema specification.

---

## Format Limitations (Expected Loss vs. Importer Bug)

Each format's known structural limitations are also embedded directly inside `manifest.json` under `formatLimitations`:

| Format | Cannot Carry (Expected Loss) | Notes |
| --- | --- | --- |
| **DOCX** (`.docx`) | `css-dropcap-float`, `raw-nfd-if-word-normalizes` | Full OOXML structure, `word/footnotes.xml`, nested tables, custom list numbering, embedded plates, OMML equations, inline runs & `<w:rtl/>`. |
| **ODT** (`.odt`) | `omml-math-object`, `dotted-underline-distinct-from-solid` | ODF 1.3 with `<text:note>` footnotes, nested tables, custom list styles, embedded `Pictures/`, inline spans; equations emitted as Unicode display strings. |
| **EPUB** (`.epub`) | `print-running-headers`, `page-number-fields` | EPUB 3.0 XHTML chapters, `epub:type="footnote"`, MathML 3.0 equations, nested tables, custom list markers, bidi `dir` attributes, relative image assets. |
| **HTML** (`.html`) | `print-running-headers`, `page-number-fields` | Standalone HTML5 with linked footnotes, MathML 3.0 equations, nested tables, custom lists, bidi attributes, and base64-embedded raster plates. |
| **RTF** (`.rtf`) | `mathml-or-omml-tree`, `semantic-figure-alt-text` | RTF 1.9 with `\footnote`, nested tables (`\nesttableprops`), custom bullets, `\jpegblip` plates, signed 16-bit `\uN?` Unicode escapes (with surrogate pairs); equations as Unicode text. |
| **Markdown** (`.md`) | `native-small-caps-syntax`, `native-merged-or-nested-table-syntax`, `native-underline-or-bidi-syntax`, `embedded-binary-images`, `running-headers` | GFM/Pandoc Markdown with inline HTML fallbacks for small caps, underline, bidi spans, and nested tables; images referenced via relative `images/*.jpg` paths; footnotes as `[^fn-N]`. |
| **Plain Text** (`.txt`) | `footnote-hyperlinks`, `bold-italic-smallcaps-emphasis`, `superscript-subscript-baseline`, `nested-table-structure`, `embedded-images`, `bidi-markup-attributes`, `mathml-or-omml-equations`, `heading-hierarchy-markup` | UTF-8 plain text; tables rendered as 76-column box-drawn approximations; images replaced with text placeholders; footnotes rendered as inline `[N]` with a section-end block. |
| **PDF** (`.pdf`, optional) | `semantic-heading-tree-unless-tagged`, `logical-table-and-nested-table-grid`, `footnote-linkage`, `list-nesting-semantics`, `small-caps-vs-uppercase-distinction`, `mathml-tree`, `source-nfd-vs-nfc-distinction` | Fixed-layout visual format that loses logical document structure during extraction. Headless Chromium is not bundled here; PDF is omitted unless printed externally from the deterministic `.html` output. |

---

## Sample Corpus (`corpus-sample/`)

The repository includes a pre-generated `small` sample corpus at `corpus-sample/` for `en`, `ar`, `hi`, and `ja` (`--seed 42`), complete with each language's `manifest.json` and a root `corpus-sample/SHA256SUMS` checksum file.

---

## Testing & Verification

```bash
# Run the full Vitest verification suite
npm test

# TypeScript strict typecheck
npm run lint

# Compare producer profiles against real-app calibration files under calibration/<app>/
npm run calibrate
```

The test suite verifies:
- **Byte-identical `reference` baseline**: Asserts `--producer reference` matches Valhalla v1.1.0 (`db42335`) SHA-256 digests bit-for-bit across `en`, `ar`, `hi`, `ja`, and `mr`.
- **Producer profiles & traps**: Asserts `pages-observed` defines zero `Heading 1..9` styles and strictly the four observed paragraph styles (`Default`, `Body`, `Heading`, `TOC 1`), asserts Beuk-native `expectedSections` vocabulary, asserts determinism across all 10 producers, and verifies all 9 combinable traps and the calibration fingerprinter.
- **Single-space prose normalization**: Verifies `src/engine/spacing.ts` eliminates double spaces in prose across every format while preserving monospace field-report alignment and math spacing.
- **Determinism**: Generates all 58 languages at `small` twice with `--seed 42`, asserts identical SHA-256 hashes for every emitted file and manifest, asserts total size across all 58 languages is under 40 MB, and confirms every required feature appears at least once.
- **Manifest truth**: Parses emitted `.docx`, `.odt`, `.epub`, `.html`, `.md`, `.txt`, and `.rtf` files with independent readers (not emitter code) and verifies footnote counts, word counts, and character counts against `manifest.json`.
- **Format validity**: Verifies DOCX/ODT/EPUB ZIP integrity and required parts (including uncompressed `mimetype` first entry), HTML structure, balanced RTF braces, and runs EPUBCheck when `java`/`epubcheck` is installed (explicitly reporting a skip reason when absent).
- **Zero network**: Patches Node sockets and `fetch` to fail on any outbound attempt during full generation, plate loading, and canon validation.
- **Canon self-check**: Validates `POST /api/v1/editorial/canon-validate` passes on generated books and flags injected age/date contradictions.
