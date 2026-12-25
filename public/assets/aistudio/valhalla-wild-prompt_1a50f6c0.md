# Beuk Valhalla 1.2.0 — files from the wild (producer profiles)

You are working on **Beuk Valhalla**, the deterministic test-corpus generator for Beuk's importer (repo `beuk-valhalla`,
read `README.md`, `CANON.md` and `src/engine/` first, especially `src/engine/emitters/*` and `src/engine/manifestGenerator.ts`).

## Why this exists (read this first)

On 2026-12-08 a real writer's Word file broke Beuk's import on production: the whole book (23 stories, ~55,000 words)
came in as ONE "Preface". Every word arrived (the word tally said 0 unaccounted), so every existing check passed. The
structure was wrong, silently.

The cause: the file was not written by Microsoft Word. Its chapter style was named just **"Heading"** (styleId
`Heading`, no number), marked as a heading only by `<w:outlineLvl w:val="0"/>` in the style. Body text used styles
named **"Default"** and **"Body"**. The contents page was typed `TOC 1` paragraphs with the page number glued to the
title ("The Last Slice7", "Preface" + roman "III"). Each story began after an empty paragraph holding
`<w:br w:type="page"/>`. These are, we believe, Apple Pages' export conventions (unverified: the file carried no
`docProps/app.xml`).

Valhalla never produced such a file, because `docxEmitter.ts` writes exactly one dialect: Word's own `Heading1`
named "heading 1". Valhalla varies the BOOK (58 languages, tables, notes, bidi…) but never the APP THAT SAVED IT.
That is the gap to close. Real writers send files from Word (Windows and Mac), Pages, Google Docs, LibreOffice,
Scrivener, Ulysses, and hand-formatted documents with no styles at all.

## The rule above all others: never invent a dialect

A producer profile imitates what a real application actually writes. You do not know these by heart, and a
made-up dialect is worse than none: it tests a file nobody will ever send.

- For every profile, state in `docs/producers.md` exactly which features it reproduces and **where each one comes
  from**: an export we have on disk (see "Calibration" below), the application's published documentation (link it),
  or **UNVERIFIED** in capitals. Never present an unverified feature as fact.
- Start only with features you can ground. A profile with three grounded features beats one with twenty guessed ones.
- If you are unsure whether an app does something, leave it out and list it under "Open questions" in
  `docs/producers.md`.

## What to build

### 1. A new axis: `--producer`

`npx valhalla generate --lang en --size small --seed 42 --producer pages,google-docs --out ./corpus`

- `--producer <list|all>`, default `reference` (exactly today's output, byte-identical: existing hashes must not
  change; prove it with a test).
- Output path gains the producer: `<out>/<lang>/<producer>/*`. `SHA256SUMS` covers everything.
- Deterministic: identical inputs including producer → byte-identical files.
- The producer changes only how the book is ENCODED. The book itself (sections, words, notes, tables) and therefore
  `manifest.json`'s ground truth stay the same for every producer, except where a producer genuinely cannot carry
  something (then the manifest says so; see 3).

### 2. The profiles (first wave)

Each is a small, documented, tested module under `src/engine/producers/`. Per format where it applies (DOCX first;
ODT, RTF, HTML, MD, TXT, EPUB where the app exports them).

| Profile | What it imitates | Structure features to reproduce (ground each one) |
|---|---|---|
| `reference` | today's output | unchanged |
| `pages-observed` | the 2026-12-08 file | chapter style named "Heading" with outlineLvl 0 and no number; "Default"/"Body" body styles; typed `TOC 1` contents with page numbers glued to titles (arabic and roman); page break as an empty paragraph with `w:br type="page"` before each heading; a title page made of plain Body paragraphs (title, subtitle, "By …", a contact block with a fictional name/email/phone/city); a Dedication as plain paragraphs; a Preface under the same "Heading" style; back matter (Acknowledgements, Afterword, Glossary) under the same style. Reproduce THIS one exactly first: it is the regression we just fixed. |
| `word-win` / `word-mac` | Microsoft Word | built-in "heading 1/2/3", a real TOC field (`w:fldChar`/`instrText TOC \o "1-3"`), section breaks (`w:sectPr`) between parts, `pageBreakBefore` in the style |
| `google-docs` | Google Docs .docx export | chapters as "Title"/"Subtitle" or "heading 1"; direct formatting on runs; empty paragraphs for spacing; lists by `w:numPr` |
| `libreoffice` | LibreOffice Writer .docx and .odt | "Heading 1" with LibreOffice's own style ids; custom styles based on "Heading" with `outline-level` / `w:outlineLvl`; ODT `text:h` with `text:outline-level` |
| `custom-styles` | writer-made templates | chapter style named e.g. "Chapter Title" or "CT" with `w:basedOn` a style that carries the outline level (level inherited, not on the style itself); a direct `w:outlineLvl` on the paragraph with no style |
| `scrivener-compile` | Scrivener compile to .docx/.rtf | chapter titles as centred bold "Chapter One" lines with direct formatting, often no heading style; RTF `\outlinelevel` |
| `hand-formatted` | no styles at all | headings as centred, bold, larger runs in "Normal"; chapters separated only by page breaks; "CHAPTER 1" typed lines; "* * *" scene breaks |
| `typed-only` | plain text / Markdown writers | ALL-CAPS chapter lines, setext (`===`) headings, bold-line headings in Markdown, numbered "1." chapter lines |

Ground each row before you build it. If a row cannot be grounded, build the grounded part and record the rest as an
open question.

### 3. Structure in the manifest, not just words

`manifest.json` must state the STRUCTURE Beuk should produce, per producer:

- `expectedSections`: ordered `{ kind: "front"|"body"|"back", type, title }` (e.g. dedication, preface, toc,
  chapter ×N, acknowledgments, afterword, glossary).
- `expectedChapterCount`.
- `structureSignals`: which signals this file carries (`styleNames`, `outlineLevels`, `tocField`, `typedToc`,
  `pageBreaks`, `typedChapterLines`, `none`).
- When a producer leaves NO reliable signal (e.g. a hand-formatted file whose headings look exactly like body
  text), the manifest says `structureSignals: ["none"]` and `expectedBehaviour: "warn"`: the right result is that
  Beuk tells the writer it could not find chapters and offers a split, NOT a silent guess. Never write an expected
  structure the file itself does not support.

### 4. The trap catalogue (combine with any profile)

Small flags, each a real shape we must survive: `--trap typed-toc-page-numbers`, `--trap preface-first`,
`--trap contact-block-on-title-page`, `--trap backslash-in-title` (a title ending in a stray "\", as typed),
`--trap afterword-and-glossary`, `--trap empty-paragraph-spacing`, `--trap heading-without-text`,
`--trap toc-field-not-updated` (TOC field whose cached entries no longer match the headings). Each documented with
why it exists.

### 5. Tests inside Valhalla

- Per profile: assert the emitted XML really carries the profile's features (style ids/names, outlineLvl, TOC
  form, break form) and that the manifest's expected structure matches the book.
- `reference` output byte-identical to 1.1.0 (hash test).
- Determinism per producer.
- `pages-observed`: a test that builds the file and checks every feature listed in its row.

### 6. Calibration against real files (the owner will supply them)

Create `calibration/README.md` asking for: the same short public-domain sample (no private text) exported from each
app. When a real export is added under `calibration/<app>/`, a script `npm run calibrate` extracts its structural
fingerprint (style names and ids, outline levels per style, TOC form, page-break form, section breaks, numbering)
and compares it with the matching profile's output, printing every difference. A profile is "calibrated" only when
that comparison is clean; until then `docs/producers.md` marks it UNVERIFIED. Never commit a writer's real
manuscript; only exports of public-domain text.

## Constraints

- Keep Valhalla local-only: no network calls, no AI calls at runtime, no new heavy dependencies (ask first).
- Version bump to **1.2.0**; CHANGELOG entry; README section on producers and traps.
- Small size stays small: the full matrix (58 languages × producers × formats) must remain generatable in CI; add
  `--producer all` but keep the default corpus size as today.
- Deliver as a branch and a pull request on `beuk-valhalla`, with `docs/producers.md` listing, for every profile:
  features, the source of each feature, UNVERIFIED items, and open questions.

## Definition of done

1. `npx valhalla generate --lang en --size small --producer pages-observed` produces a DOCX that, imported into a
   Beuk build from before 2026-12-08, reproduces the bug (one Preface, no chapters), and imported into a build with
   the fix gives the manifest's `expectedSections`.
2. Every profile and trap documented with sources; unverified items marked.
3. Tests green; `reference` byte-identical to 1.1.0.
