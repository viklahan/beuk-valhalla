# Producer Profiles & Structural Traps

This document is the ground-truth provenance record for every producer profile in `src/engine/producers/` and every combinable trap flag (`--trap`).

**Rule:** Never confuse spec-valid XML with verified real-application behaviour. Every feature reproduced by Valhalla separates two independent facts:

1. **Spec validity (`Spec-valid`):** Which published format standard (ISO/IEC 29500-1 OOXML, OASIS ODF 1.3, Microsoft RTF 1.9.1, CommonMark 0.31.2) makes the emitted syntax legal. Standard citations prove only that the markup is valid — **never** that a real app emits it that way.
2. **Real-app verification (`Observed` / `Reference` / `UNVERIFIED`):**
   - **Reference:** Valhalla's own frozen v1.1.0 baseline emitter (commit `db42335`).
   - **Observed:** Directly observed in a real file (specifically the 2026-12-08 production regression file, or a calibration export placed under `calibration/<app>/`).
   - **UNVERIFIED:** How the real application actually writes this feature has **not** yet been verified against a real calibration export under `calibration/<app>/` via `npm run calibrate`.

---

## Producer Profiles (`--producer <id|all>`)

### 1. `reference` (default)
- **App verification:** **Reference** (Valhalla v1.1.0 frozen baseline, commit `db42335`)
- **Formats affected:** All 7 (`docx`, `rtf`, `odt`, `html`, `md`, `txt`, `epub`)
- **Structure signals:** `styleNames`, `pageBreaks` (`expectedBehaviour: "import-structured"`)
- **Reproduced features & provenance:**
  | Feature | Spec-valid basis | App verification | Notes |
  | --- | --- | --- | --- |
  | DOCX `Normal`, `Heading1` (`heading 1`), `Heading2` (`heading 2`) without `w:outlineLvl` | ISO/IEC 29500-1 WordprocessingML (`w:style`, `w:name`) | **Reference** | Valhalla v1.1.0 baseline (`src/engine/emitters/docxEmitter.ts`) |
  | Empty `<w:p><w:r><w:br w:type="page"/></w:r></w:p>` between sections | ISO/IEC 29500-1 WordprocessingML (`w:br w:type="page"`) | **Reference** | Valhalla v1.1.0 baseline |
  | `docProps/app.xml` omitted | OPC package (core properties only) | **Reference** | Valhalla v1.1.0 baseline |
- **Open questions:** None — intentionally frozen so `--producer reference` stays 100% byte-identical to v1.1.0 across releases.

---

### 2. `pages-observed` (alias: `pages`)
- **App verification:** **Observed** (2026-12-08 production regression file); **Apple Pages attribution is UNVERIFIED** because `docProps/app.xml` was absent from the observed file.
- **Formats affected:** `docx` (primary), plus matching front/back-matter structure in `odt`, `rtf`, `md`, `txt`
- **Structure signals:** `outlineLevels`, `typedToc`, `pageBreaks` (`expectedBehaviour: "import-structured"`)
- **Strict style invariant:** `word/styles.xml` defines **only** the four observed paragraph styles — `Default`, `Body`, `Heading` (`<w:outlineLvl w:val="0"/>`), and `TOC 1` (plus footnote styles only if the book contains footnotes). It defines **zero** `"heading 1"`..`"heading 9"` styles (any case, any spacing), and every sub-heading is emitted as a plain `Body` paragraph with a bold run.
- **Reproduced features & provenance:**
  | Feature | Spec-valid basis | App verification | Notes |
  | --- | --- | --- | --- |
  | Paragraph styles restricted strictly to `Default`, `Body`, `Heading` (`<w:outlineLvl w:val="0"/>`), and `TOC 1` (plus footnote styles only when footnotes exist); zero `Heading 1`..`Heading 9` styles | ISO/IEC 29500-1 WordprocessingML (`w:style`, `w:name`, `w:outlineLvl`) | **Observed** (file) / **UNVERIFIED** (Pages attribution) | Directly observed in the 2026-12-08 production regression file (23 stories, ~55k words) |
  | Sub-headings written as plain `Body` paragraphs (bold run) | ISO/IEC 29500-1 WordprocessingML (`w:pStyle w:val="Body"`, `w:b`) | **Observed** (file) | Observed file had no `Heading 2` style |
  | Typed `TOC 1` paragraphs (`styleId="TOC1"`, `<w:name w:val="TOC 1"/>`) with roman and arabic page numbers glued onto titles (e.g. `"PrefaceIII"`, `"Title7"`) | ISO/IEC 29500-1 WordprocessingML (`w:pStyle`) | **Observed** (file) / **UNVERIFIED** (Pages attribution) | Directly observed in the 2026-12-08 production regression file |
  | Empty page-break paragraph `<w:p><w:r><w:br w:type="page"/></w:r></w:p>` before each heading | ISO/IEC 29500-1 WordprocessingML (`w:br w:type="page"`) | **Observed** (file) | Directly observed in the 2026-12-08 production regression file |
  | Title page in plain `Body` paragraphs: title, subtitle, `"By …"`, and fictional contact block (name, `example.invalid` email, fictional phone, city) | ISO/IEC 29500-1 WordprocessingML (`w:pStyle w:val="Body"`) | **Observed** (file) | Directly observed in the 2026-12-08 production regression file |
  | Dedication emitted as plain `Body` paragraphs between title page and TOC | ISO/IEC 29500-1 WordprocessingML (`w:pStyle w:val="Body"`) | **Observed** (file) | Directly observed in the 2026-12-08 production regression file |
  | Preface emitted before Chapter 1 and back matter (Acknowledgements, Afterword, Glossary) emitted at the end under the exact same `"Heading"` style as chapters | ISO/IEC 29500-1 WordprocessingML (`w:pStyle w:val="Heading"`) | **Observed** (file) | Directly observed in the 2026-12-08 production regression file |
  | `docProps/app.xml` omitted from package | OPC package (core properties only) | **Observed** (file) / **UNVERIFIED** (Pages attribution) | Directly observed in the 2026-12-08 production regression file |
- **Open questions:**
  - **UNVERIFIED:** Confirm via `calibration/pages/` whether Apple Pages on macOS/iOS actually exports these exact `Heading` / `Default` / `Body` / `TOC 1` styles and omits `docProps/app.xml`.
  - Confirm whether current Pages versions emit tab leaders or raw glued text in `TOC 1` paragraphs.

---

### 3. `word-win`
- **App verification:** **UNVERIFIED** (XML is spec-valid OOXML; how current Microsoft Word on Windows actually exports these elements awaits a real export in `calibration/word-win/`).
- **Formats affected:** `docx`
- **Structure signals:** `styleNames`, `outlineLevels`, `tocField`, `pageBreaks` (`expectedBehaviour: "import-structured"`)
- **Reproduced features & provenance:**
  | Feature | Spec-valid basis | App verification | Notes |
  | --- | --- | --- | --- |
  | Built-in `Heading1` (`heading 1`, `outlineLvl=0`), `Heading2` (`heading 2`, `outlineLvl=1`), `Heading3` (`heading 3`, `outlineLvl=2`) | ISO/IEC 29500-1 WordprocessingML (`w:style`, `w:name`, `w:outlineLvl`) | **UNVERIFIED** | Exact attributes emitted by current Word for Windows await `calibration/word-win/` |
  | Real OOXML TOC field: `w:fldChar begin` → `w:instrText TOC \o "1-3" \h \z \u` → `w:fldChar separate` → cached `TOC1` entries → `w:fldChar end` | ISO/IEC 29500-1 WordprocessingML (`w:fldChar`, `w:instrText` TOC field) | **UNVERIFIED** | Exact field switches and SDT wrapper used by Word for Windows await `calibration/word-win/` |
  | `<w:pageBreakBefore/>` on `Heading1` style rather than empty break paragraphs | ISO/IEC 29500-1 WordprocessingML (`w:pageBreakBefore`) | **UNVERIFIED** | Await `calibration/word-win/` to confirm default template behaviour |
  | Section breaks via paragraph-level `<w:pPr><w:sectPr><w:type w:val="nextPage"/>…</w:sectPr></w:pPr>` between front matter, body, and back matter | ISO/IEC 29500-1 WordprocessingML (`w:sectPr`, `w:type`) | **UNVERIFIED** | Exact section-break output of Word for Windows awaits `calibration/word-win/` |
  | `docProps/app.xml` with `<Application>Microsoft Office Word</Application>` and `<AppVersion>16.0000</AppVersion>` | ISO/IEC 29500-1 Extended Properties (`Application`, `AppVersion`) | **UNVERIFIED** | Exact strings for current Microsoft 365 Word on Windows await `calibration/word-win/` |
- **Open questions:**
  - Verify whether current Word for Windows wraps auto-generated TOCs in `<w:sdt><w:sdtPr><w:docPartGallery w:val="Table of Contents"/>` by default.
  - Verify exact `docProps/app.xml` `<Application>` and `<AppVersion>` values against a real Windows export.

---

### 4. `word-mac`
- **App verification:** **UNVERIFIED** (XML is spec-valid OOXML; how current Microsoft Word on macOS actually exports these elements awaits `calibration/word-mac/`).
- **Formats affected:** `docx`
- **Structure signals:** `styleNames`, `outlineLevels`, `tocField`, `pageBreaks` (`expectedBehaviour: "import-structured"`)
- **Reproduced features & provenance:**
  | Feature | Spec-valid basis | App verification | Notes |
  | --- | --- | --- | --- |
  | Built-in `Heading1`/`Heading2`/`Heading3` with `w:outlineLvl`, `<w:pageBreakBefore/>`, real `TOC \o "1-3"` field, and `<w:sectPr>` section breaks | ISO/IEC 29500-1 WordprocessingML (`w:style`, `w:outlineLvl`, `w:fldChar`, `w:pageBreakBefore`, `w:sectPr`) | **UNVERIFIED** | Await `calibration/word-mac/` |
  | `docProps/app.xml` with `<Application>Microsoft Macintosh Word</Application>` | ISO/IEC 29500-1 Extended Properties (`Application`, `AppVersion`) | **UNVERIFIED** | Exact macOS Word `docProps/app.xml` strings and differences vs `word-win` await `calibration/word-mac/` |
- **Open questions:**
  - Verify exact differences (if any) between Word for macOS and Word for Windows in `word/styles.xml`, TOC switches, and `docProps/app.xml`.

---

### 5. `google-docs`
- **App verification:** **UNVERIFIED** (XML is spec-valid OOXML; how Google Docs actually exports `.docx` awaits `calibration/google-docs/`).
- **Formats affected:** `docx`
- **Structure signals:** `styleNames`, `outlineLevels`, `pageBreaks` (`expectedBehaviour: "import-structured"`)
- **Reproduced features & provenance:**
  | Feature | Spec-valid basis | App verification | Notes |
  | --- | --- | --- | --- |
  | `Title` / `Subtitle` styles on title page and `Heading1` (`heading 1`, `outlineLvl=0`) on chapters | ISO/IEC 29500-1 WordprocessingML (`w:style`, `w:name`, `w:outlineLvl`) | **UNVERIFIED** | Exact Google Docs `.docx` export style IDs await `calibration/google-docs/` |
  | Explicit direct run formatting (`Arial`, `sz=22`, `color=000000`) emitted on body runs | ISO/IEC 29500-1 WordprocessingML (`w:rPr`, `w:rFonts`, `w:sz`, `w:color`) | **UNVERIFIED** | Exact attributes await `calibration/google-docs/` |
  | Empty `Normal` paragraphs inserted between body paragraphs for vertical spacing | ISO/IEC 29500-1 WordprocessingML (`w:p`) | **UNVERIFIED** | Exact spacing behaviour awaits `calibration/google-docs/` |
  | Lists encoded via `<w:numPr><w:ilvl .../><w:numId .../></w:numPr>` | ISO/IEC 29500-1 WordprocessingML (`w:numPr`, `w:ilvl`, `w:numId`) | **UNVERIFIED** | Exact `numbering.xml` output awaits `calibration/google-docs/` |
  | `docProps/app.xml` omitted | OPC package (core properties only) | **UNVERIFIED** | Confirm presence/absence in `calibration/google-docs/` |
- **Open questions:**
  - Confirm whether Google Docs exports `Title` with `w:outlineLvl=0` or omits `outlineLvl`.
  - Confirm exact `word/numbering.xml`, styleId casing, and page-break XML exported by Google Docs.

---

### 6. `libreoffice`
- **App verification:** **UNVERIFIED** (XML is spec-valid OOXML / ODF 1.3; how LibreOffice Writer actually exports these elements awaits `calibration/libreoffice/`).
- **Formats affected:** `docx`, `odt`
- **Structure signals:** `styleNames`, `outlineLevels`, `pageBreaks` (`expectedBehaviour: "import-structured"`)
- **Reproduced features & provenance:**
  | Feature | Spec-valid basis | App verification | Notes |
  | --- | --- | --- | --- |
  | DOCX: base `Heading` style, `Heading1` (`Heading 1`) and custom `ChapterHeadingLO` (`Chapter Heading`) based on `Heading`, both carrying `<w:outlineLvl w:val="0"/>` | ISO/IEC 29500-1 WordprocessingML (`w:style`, `w:basedOn`, `w:outlineLvl`) | **UNVERIFIED** | Exact DOCX filter output awaits `calibration/libreoffice/` |
  | ODT: `<text:h text:outline-level="1">` with `style:parent-style-name="Heading"` and `style:default-outline-level="1"` in `styles.xml` | OASIS ODF 1.3 (`text:h`, `text:outline-level`, `style:parent-style-name`, `style:default-outline-level`) | **UNVERIFIED** | Exact ODT style naming awaits `calibration/libreoffice/` |
  | DOCX `docProps/app.xml` `<Application>LibreOffice/24.8</Application>` and ODT `<meta:generator>LibreOffice/24.8</meta:generator>` | ISO/IEC 29500-1 Extended Properties & OASIS ODF 1.3 (`meta:generator`) | **UNVERIFIED** | Exact version/platform generator string awaits `calibration/libreoffice/` |
- **Open questions:**
  - Verify exact `styleId` escaping LibreOffice Writer uses for custom heading styles on `.docx` export.

---

### 7. `custom-styles`
- **App verification:** **UNVERIFIED** (synthetic stress profile using spec-valid OOXML; not calibrated against a specific real-world template).
- **Formats affected:** `docx`
- **Structure signals:** `outlineLevels`, `pageBreaks` (`expectedBehaviour: "import-structured"`)
- **Reproduced features & provenance:**
  | Feature | Spec-valid basis | App verification | Notes |
  | --- | --- | --- | --- |
  | Custom style `styleId="CT"` (`<w:name w:val="Chapter Title"/>`) inherits `<w:outlineLvl w:val="0"/>` through `<w:basedOn w:val="BaseChapterHeading"/>` rather than declaring `w:outlineLvl` directly on `CT` | ISO/IEC 29500-1 WordprocessingML (`w:basedOn`, `w:outlineLvl`) | **UNVERIFIED** | Synthetic stress profile; real author template inheritance chains await calibration samples |
  | Final chapter heading uses direct `<w:pPr><w:pStyle w:val="Normal"/><w:outlineLvl w:val="0"/></w:pPr>` with no heading style name at all | ISO/IEC 29500-1 WordprocessingML (paragraph-level `w:outlineLvl`) | **UNVERIFIED** | Synthetic stress profile |
  | Body paragraphs use custom `ManuscriptBody` (`Manuscript Body`) style based on `Normal` | ISO/IEC 29500-1 WordprocessingML (`w:style`, `w:basedOn`) | **UNVERIFIED** | Synthetic stress profile |
- **Open questions:**
  - Add deeper inheritance chains (3+ hops) and explicit `outlineLvl=9` override tests if needed by Beuk.

---

### 8. `scrivener-compile`
- **App verification:** **UNVERIFIED** (syntax is spec-valid OOXML / RTF 1.9.1; how Scrivener 3 Manuscript compile actually writes DOCX and RTF awaits `calibration/scrivener/`).
- **Formats affected:** `docx`, `rtf`
- **Structure signals:** `outlineLevels`, `pageBreaks`, `typedChapterLines` (`expectedBehaviour: "import-structured"`)
- **Reproduced features & provenance:**
  | Feature | Spec-valid basis | App verification | Notes |
  | --- | --- | --- | --- |
  | DOCX: centred bold direct-formatted `"Chapter One"` / `"Chapter Two"` paragraphs in `Normal` with no Word heading style | ISO/IEC 29500-1 WordprocessingML (`w:pStyle`, `w:jc`, `w:b`) | **UNVERIFIED** | Exact DOCX output of Scrivener 3 Manuscript compile awaits `calibration/scrivener/` |
  | RTF: `\outlinelevel0` on chapter headings alongside centred bold `"Chapter One"` formatting | Microsoft RTF 1.9.1 Specification (`\outlinelevelN` control word) | **UNVERIFIED** | Whether Scrivener compile emits `\outlinelevel0` by default awaits `calibration/scrivener/` |
  | Scene breaks emitted as centred `* * *` | Plain paragraph text in OOXML / RTF | **UNVERIFIED** | Verify in `calibration/scrivener/` |
- **Open questions:**
  - Verify whether Scrivener 3 on macOS and Windows emits `w:outlineLvl` in DOCX compile by default or only in RTF.

---

### 9. `hand-formatted`
- **App verification:** **UNVERIFIED** (synthetic author-habit profile using spec-valid DOCX/ODT/RTF/TXT).
- **Formats affected:** `docx`, `odt`, `rtf`, `txt`
- **Structure signals:** `pageBreaks`, `typedChapterLines` (`expectedBehaviour: "import-structured"`)
- **Reproduced features & provenance:**
  | Feature | Spec-valid basis | App verification | Notes |
  | --- | --- | --- | --- |
  | Zero heading styles and zero `outlineLvl` attributes across DOCX/ODT/RTF | ISO/IEC 29500-1, OASIS ODF 1.3, Microsoft RTF 1.9.1 | **UNVERIFIED** | Synthetic model of hand-formatted manuscripts |
  | Centred, bold, enlarged (`sz=36` / `\fs36`) `"CHAPTER 1"` direct-formatted runs in `Normal` | ISO/IEC 29500-1 (`w:jc`, `w:b`, `w:sz`) & RTF 1.9.1 (`\qc`, `\b`, `\fs`) | **UNVERIFIED** | Synthetic representation of hand-formatted drafts |
  | Explicit page breaks (`<w:br w:type="page"/>` / `\page`) between chapters and `* * *` scene breaks | ISO/IEC 29500-1 (`w:br w:type="page"`) & RTF 1.9.1 (`\page`) | **UNVERIFIED** | Real author spacing habits vary |
- **Open questions:**
  - Gather anonymised real-world samples of hand-formatted drafts to check typical heading font-size jumps and spacing patterns.

---

### 10. `typed-only`
- **App verification:** **UNVERIFIED** (synthetic plain-text / Markdown author-habit profile).
- **Formats affected:** `txt`, `md`, `docx`
- **Structure signals:** `typedChapterLines` (`expectedBehaviour: "import-structured"`)
- **Reproduced features & provenance:**
  | Feature | Spec-valid basis | App verification | Notes |
  | --- | --- | --- | --- |
  | Plain text (`.txt`): ALL-CAPS chapter lines and numbered `"1. TITLE"` lines | UTF-8 plain text | **UNVERIFIED** | Synthetic plain-text manuscript habit |
  | Markdown (`.md`): setext `===` headings, standalone bold-line headings (`**Title**`), and numbered `"1. Title"` lines | CommonMark 0.31.2 (setext headings, strong emphasis) | **UNVERIFIED** | Setext syntax is CommonMark-valid; mixing bold/numbered chapter lines is synthetic |
  | DOCX: plain `Normal` paragraphs with ALL-CAPS / numbered `"1."` chapter lines and no styles/page breaks | ISO/IEC 29500-1 WordprocessingML (`w:p`, `w:pStyle="Normal"`) | **UNVERIFIED** | Models plain text pasted into Word without styles |
- **Open questions:**
  - Verify whether additional plain-text chapter idioms (Roman numerals alone, `---` underlines) should be added later.

---

## Structural Trap Catalogue (`--trap <list>`)

Every non-exclusive trap can be combined with any producer profile via `--trap <id1,id2>` (CLI) or `traps: [...]` (local API). Exclusive traps (currently `seeded-mole`) stand alone and override all other structural traps.

| Trap ID | What it emits | Why it exists |
| --- | --- | --- |
| `typed-toc-page-numbers` | Typed `TOC 1` paragraphs with roman & arabic page numbers glued onto titles (`"PrefaceIII"`, `"Title7"`) | Observed in the 2026-12-08 regression; catches importers that fail to strip glued page numerals or import TOC as body |
| `preface-first` | Front-matter `Preface` before Chapter 1 using the exact same heading style as chapters | Observed in 2026-12-08; caused the entire 23-story book to be swallowed into one `"Preface"` section |
| `contact-block-on-title-page` | Fictional author contact block (`Clara Halvorsen`, `clara.halvorsen@example.invalid`, `+41 22 555 0142`, `Geneva, Switzerland`) in plain body paragraphs on page 1 | Real submissions put agent/author contact lines on page 1; must stay front matter and never become a chapter |
| `backslash-in-title` | Literal trailing `\` appended to the book title and Chapter 1 heading | Tests escaping in RTF, Markdown, JSON, and regex heading matchers |
| `afterword-and-glossary` | Appends `Acknowledgements`, `Afterword`, and `Glossary` under the exact same heading style as chapters | Observed in 2026-12-08; tests back-matter classification (`acknowledgments` + `unknown` with heading title) vs chapter counting |
| `empty-paragraph-spacing` | Inserts empty spacer paragraphs (`<w:p/>`) between body paragraphs | Common Word/Google Docs habit; must not trigger bogus scene breaks or empty blocks |
| `heading-without-text` | Empty paragraph carrying the active chapter heading style (zero text runs) right before Chapter 1 | Accidental blank heading lines must be ignored rather than spawning an empty ghost chapter |
| `toc-field-not-updated` | Real OOXML `TOC \o "1-3"` field whose cached entries carry outdated working titles & page numbers | Authors forget to press F9 in Word; importers must trust actual body headings over stale TOC cache |
| `no-structure-signals` | Strips heading styles, outline levels, TOC blocks, page breaks, and chapter prefixes (`structureSignals: ["none"]`, `expectedBehaviour: "warn"`) | Verifies Beuk warns on truly unstructured manuscripts instead of silently merging everything into one chapter |
| `legacy-font-encoding` *(UNVERIFIED)* | Transcodes Devanagari text in emitted artifacts into legacy 8-bit non-Unicode Latin/Windows-1252 glyph sequences and declares the legacy font face (`SHREE-DEV7-0714` for Shree-Lipi 7; `SHREE-DEV-0708` for Shree-Lipi 4–6) across DOCX, RTF, ODT, HTML, EPUB, MD, and TXT, while keeping `manifest.json` in Unicode NFC | Tests detection and transcoding of legacy Indian 8-bit fonts where Latin code points draw Indian letters — a font-level property combinable with any producer profile |
| `seeded-mole` *(exclusive)* | Whole-file 30-chapter stress specimen (`src/assets/fixtures/seeded-mole.txt`, *"THE GLASS HARBOR"* by A. N. Testwriter): `size=small` emits the exact verbatim ~52.5k-word file, and `size=full` deterministically expands each of the 30 chapters from 3 to 7 rotated scenes (~122k words total) while keeping the exact front matter, dot-leader TOC, 3 part dividers, 6 chapter heading formats, CRLF + bare `\r` memos, NBSP/SHY/ZWSP, Windows-1252 mojibake `â€”`, monotonic mid-paragraph running headers, `[cut this line later]` notes, mixed scene breaks, and `ABOUT THE AUTHOR` back matter across all 7 formats | End-to-end whole-file ingestion stress trap ("seeded mole"); mutually exclusive with all other structural traps |

### `legacy-font-encoding` Provenance & Table Separation (**UNVERIFIED**)

`legacy-font-encoding` is modeled as a **structural trap** rather than a producer profile because Latin/Windows-1252 codes drawing Indian letters belong to the legacy font encoding, not to the word processor that saved the file. It combines freely with any non-exclusive producer profile (e.g. `reference`, `pages-observed`, `word-win`, `libreoffice`) and takes explicit settings so additional families (such as Kruti Dev or APS-DV) fit the same schema:

- **`fontFamily`**: `shreelipi` (extensible)
- **`version`**: `7` (default) or `4-6` — **two completely separate, independent tables**; one never stands in for the other
- **`language`**: Devanagari language code (`mr`, `hi`, `sa`, `ne`, `kok`, `mai`, `doi`, `brx`; defaults to the generated book's language when Devanagari, otherwise `mr`)
- **`fontName`**: Concrete font face declared in DOCX (`w:rFonts`), RTF (`\fonttbl`), ODT (`office:font-face-decls`), HTML, and EPUB CSS

| Table ID | Family / Version | Default Font & Sister Fonts | Verification Status | Notes |
| --- | --- | --- | --- | --- |
| `shreelipi-7-devanagari` | Shree-Lipi `7` | `SHREE-DEV7-0714` (sisters: `SHREE-DEV7-0708`, `SHREE-DEV7-0709`, `SHREE-DEV7-0712`) | **UNVERIFIED** | Secondary converter documentation (Pramukh Font Converter, FontConverter, Shree-Lipi 7 references) groups `SHREE-DEV7-0714` and `SHREE-DEV7-0708` under the same `SHREE-DEV7` 8-bit encoding (differing in typeface style/weight), distinct from Shree-Lipi 4–6 (`SHREE-DEV-0708`). Exact glyph-slot parity for Marathi consonants, conjuncts, eyelash-ra (`ऱ्`), pre-base `ि`, and post-cluster reph (`र्`) has **not** yet been verified against a real `SHREE-DEV7-0714` specimen. |
| `shreelipi-4-6-devanagari` | Shree-Lipi `4-6` | `SHREE-DEV-0708` (sister: `SHREE-DEV-0714`) | **UNVERIFIED** | Maintained as its own completely independent 8-bit table (`SHREE-DEV-*`, distinct from `SHREE-DEV7-*`). Exact glyph-slot parity remains **UNVERIFIED** until calibrated against a real Shree-Lipi 4–6 specimen. |

- **Ground-truth `manifest.json`:** Always stays in canonical Unicode NFC (`title`, `expectedSections`, `sections`, `totals`, etc.) and records `manifest.legacyFontEncoding` (`fontFamily`, `version`, `language`, `fontName`, `tableId`, `verificationStatus: "unverified"`, `encodedDevanagariCodePoints`, and `samplePairs`).
- **Case preservation:** Because ASCII uppercase and lowercase map to different Devanagari glyphs in legacy 8-bit fonts, emitters suppress `.toUpperCase()`, `<w:caps/>`, `<w:smallCaps/>`, and CSS `text-transform` whenever `legacy-font-encoding` is active.

