import type { ProducerProfile } from './types';

/**
 * Observed 2026-12-08 production regression file (23 stories, ~55k words).
 * Suspected Apple Pages .docx export, but app attribution is UNVERIFIED because
 * docProps/app.xml was absent from the observed package.
 *
 * CRITICAL STYLE CONSTRAINT:
 * The observed file defined ONLY four paragraph styles: Default, Body,
 * Heading (with outlineLvl="0"), and TOC 1 (plus footnote styles if footnotes
 * are present). It defined NO Heading1..Heading9 style of any case or spacing,
 * and every sub-heading is emitted as plain Body.
 */
export const PAGES_OBSERVED_PROFILE: ProducerProfile = {
  id: 'pages-observed',
  aliases: ['pages'],
  label: 'Observed 2026-12-08 DOCX (Suspected Pages)',
  summary:
    'Reproduces the exact OOXML structure of the 2026-12-08 regression file: only four paragraph styles (Default, Body, Heading with outlineLvl=0, TOC 1 — zero Heading 1..9 styles), sub-headings in plain Body, plain Body title page + contact block, Dedication, typed TOC 1 with glued arabic/roman page numbers, empty page breaks before headings, Preface and back matter under the same "Heading" style, and no docProps/app.xml.',
  formatsAffected: ['docx', 'odt', 'rtf', 'md', 'txt'],
  intrinsicTraps: [
    'contact-block-on-title-page',
    'typed-toc-page-numbers',
    'preface-first',
    'afterword-and-glossary',
  ],
  includesDedication: true,
  structureSignals: ['outlineLevels', 'typedToc', 'pageBreaks'],
  expectedBehaviour: 'import-structured',
  verifiedStatus: 'observed-2026-12-08',
  features: [
    {
      feature: 'Exactly four paragraph styles: Default, Body, Heading (<w:outlineLvl w:val="0"/>), and TOC 1 (plus footnote styles only when the book has footnotes); zero "heading 1".."heading 9" styles',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:style, w:name, w:outlineLvl)',
      appVerification: 'observed',
      verificationNote: 'Observed in 2026-12-08 production regression file; Apple Pages app attribution remains UNVERIFIED until calibration/pages/.',
    },
    {
      feature: 'Sub-headings emitted as plain Body paragraphs (bold run) rather than Heading 2',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:pStyle w:val="Body", w:b)',
      appVerification: 'observed',
      verificationNote: 'Observed in 2026-12-08 production regression file (which had no Heading 2 style).',
    },
    {
      feature: 'Typed TOC 1 paragraphs (styleId="TOC1", <w:name w:val="TOC 1"/>) with arabic and roman page numbers glued directly onto titles (e.g. "PrefaceIII", "Title7")',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:pStyle)',
      appVerification: 'observed',
      verificationNote: 'Observed in 2026-12-08 production regression file; Apple Pages app attribution remains UNVERIFIED until calibration/pages/.',
    },
    {
      feature: 'Page break emitted as an empty paragraph <w:p><w:r><w:br w:type="page"/></w:r></w:p> before each heading',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:br w:type="page")',
      appVerification: 'observed',
      verificationNote: 'Observed in 2026-12-08 production regression file.',
    },
    {
      feature: 'Title page of plain Body paragraphs containing title, subtitle, "By …", and fictional contact block (name, example.invalid email, fictional phone, city)',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:pStyle w:val="Body")',
      appVerification: 'observed',
      verificationNote: 'Observed in 2026-12-08 production regression file.',
    },
    {
      feature: 'Dedication emitted as plain Body paragraphs between title page and TOC',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:pStyle w:val="Body")',
      appVerification: 'observed',
      verificationNote: 'Observed in 2026-12-08 production regression file.',
    },
    {
      feature: 'Preface emitted before Chapter 1 and back matter (Acknowledgements, Afterword, Glossary) emitted at end under the exact same "Heading" style as chapters',
      specBasis: 'ISO/IEC 29500-1 WordprocessingML (w:pStyle w:val="Heading")',
      appVerification: 'observed',
      verificationNote: 'Observed in 2026-12-08 production regression file.',
    },
    {
      feature: 'docProps/app.xml omitted from package',
      specBasis: 'OPC package with core properties only',
      appVerification: 'observed',
      verificationNote: 'Observed in 2026-12-08 production regression file; absence of app.xml is why Apple Pages attribution is UNVERIFIED.',
    },
  ],
  openQuestions: [
    'UNVERIFIED app attribution: confirm via calibration/pages/ whether Apple Pages on macOS/iOS produces identical styleId="Heading", Default/Body, TOC 1 glued page numerals, and missing docProps/app.xml.',
    'Confirm whether Pages emits tab leaders or raw glued text in TOC 1 paragraphs across current macOS releases.',
  ],
};
