# Valhalla Producer Calibration Harness

This folder holds **real-app exports of a short public-domain sample** so Valhalla's producer profiles in `src/engine/producers/` can be verified and calibrated against actual output from real writing tools instead of guesses.

> **Privacy & Copyright Rule:** Never commit a private author manuscript or copyrighted text here. Use only a short public-domain or synthetic sample (for example, 3 short chapters from *The Meridian Dossier* test prose or a public-domain excerpt with a Title Page, Preface, 2 Chapters, a subheading, a list, a footnote, and a Table of Contents).

## Folder Layout

Place exported files under the matching app directory:

- `calibration/pages/` → Apple Pages `.docx` export (compares against `pages-observed`)
- `calibration/word-win/` → Microsoft Word on Windows `.docx` export (compares against `word-win`)
- `calibration/word-mac/` → Microsoft Word on macOS `.docx` export (compares against `word-mac`)
- `calibration/google-docs/` → Google Docs (`File → Download → Microsoft Word (.docx)`) (compares against `google-docs`)
- `calibration/libreoffice/` → LibreOffice Writer `.docx` and `.odt` exports (compares against `libreoffice`)
- `calibration/scrivener/` → Scrivener 3 Compile `.docx` and `.rtf` exports (compares against `scrivener-compile`)

## Sample Document Checklist

When exporting a calibration sample from each tool, include:
1. A title page (Title, Subtitle, Author line)
2. A Table of Contents (whatever the app creates by default)
3. A Preface using the same top-level heading style as chapters
4. At least 2 chapters (Heading 1 / Heading) with at least 1 subheading (Heading 2)
5. At least 1 bulleted list and 1 footnote
6. Explicit chapter breaks (whatever the app uses by default)

## Running the Calibration Diff

```bash
npm run calibrate
```

`scripts/calibrate.ts` inspects every `.docx`, `.odt`, and `.rtf` file placed under `calibration/<app>/`, extracts its structural fingerprint:

- **DOCX**: style IDs and names (`word/styles.xml`), `<w:basedOn>` chains, `<w:outlineLvl>` per style and directly on paragraphs, `<w:pageBreakBefore/>`, TOC form (OOXML field vs typed `TOC 1`), page-break form (empty `<w:br w:type="page"/>` vs style `pageBreakBefore` vs `<w:sectPr>`), list `<w:numPr>`, and `docProps/app.xml` presence / `<Application>` tag.
- **ODT**: `<text:h text:outline-level="...">`, parent styles & `style:default-outline-level` in `styles.xml`, and `<meta:generator>` in `meta.xml`.
- **RTF**: `\outlinelevelN` markers, `\s1` heading usage, and `\page` breaks.

It then compares each real export against Valhalla's matching producer profile and prints every structural difference so the profile and `docs/producers.md` can be updated with verified evidence.
