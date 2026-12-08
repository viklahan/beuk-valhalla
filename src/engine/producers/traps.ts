import type { TrapDefinition, TrapId } from './types';

export const TRAP_CATALOGUE: Record<TrapId, TrapDefinition> = {
  'typed-toc-page-numbers': {
    id: 'typed-toc-page-numbers',
    label: 'Typed TOC 1 with Glued Page Numbers',
    summary:
      'Emits a manually typed TOC 1 list with roman (III) and arabic (7, 19, …) page numbers glued directly onto titles without separating tabs.',
    whyItExists:
      'Observed in the 2026-12-08 regression file ("PrefaceIII", "Title7"); catches importers that treat typed TOC entries as chapter body or fail to strip glued page numbers.',
    formatsAffected: ['docx', 'odt', 'rtf', 'md', 'txt'],
  },
  'preface-first': {
    id: 'preface-first',
    label: 'Preface Before Chapter 1 (Same Heading Style)',
    summary:
      'Places a front-matter "Preface" section immediately before Chapter 1 using the exact same heading style as the chapters.',
    whyItExists:
      'Observed in the 2026-12-08 regression: caused the entire 23-story book to be swallowed into a single "Preface" section when the chapter heading style was not recognised.',
    formatsAffected: ['docx', 'odt', 'rtf', 'md', 'txt'],
  },
  'contact-block-on-title-page': {
    id: 'contact-block-on-title-page',
    label: 'Author Contact Block on Title Page',
    summary:
      'Places a fictional author contact block (name, example.invalid email, fictional phone, city) in plain body paragraphs on page 1.',
    whyItExists:
      'Real manuscript submissions carry agent/author contact lines on the title page; importers must keep them in front matter rather than promoting them to a chapter.',
    formatsAffected: ['docx', 'odt', 'rtf', 'md', 'txt'],
  },
  'backslash-in-title': {
    id: 'backslash-in-title',
    label: 'Trailing Backslash in Book & Chapter Title',
    summary:
      'Appends a literal trailing backslash (\\) to the book title and Chapter 1 heading.',
    whyItExists:
      'Exercises escaping in RTF, Markdown, JSON manifests, and regex-based heading parsers that mishandle trailing escape characters.',
    formatsAffected: ['docx', 'odt', 'rtf', 'md', 'txt'],
  },
  'afterword-and-glossary': {
    id: 'afterword-and-glossary',
    label: 'Acknowledgements, Afterword & Glossary (Same Heading Style)',
    summary:
      'Appends Acknowledgements, Afterword, and Glossary back-matter sections using the exact same heading style as chapters.',
    whyItExists:
      'Observed in the 2026-12-08 regression: verifies importers classify back-matter sections properly without inflating chapter counts.',
    formatsAffected: ['docx', 'odt', 'rtf', 'md', 'txt'],
  },
  'empty-paragraph-spacing': {
    id: 'empty-paragraph-spacing',
    label: 'Empty Spacer Paragraphs Between Body Paragraphs',
    summary:
      'Inserts empty paragraphs (<w:p/>) between body paragraphs instead of using paragraph spacing properties.',
    whyItExists:
      'Common Word and Google Docs author habit; importers must ignore empty spacer paragraphs rather than creating blank blocks or false scene breaks.',
    formatsAffected: ['docx', 'odt', 'rtf'],
  },
  'heading-without-text': {
    id: 'heading-without-text',
    label: 'Empty Paragraph Carrying Heading Style',
    summary:
      'Emits an empty paragraph with the active chapter heading style (and zero text runs) right before Chapter 1.',
    whyItExists:
      'Authors frequently press Enter on a heading line and leave an empty styled paragraph behind; importers must not spawn a ghost empty chapter.',
    formatsAffected: ['docx', 'odt', 'rtf'],
  },
  'toc-field-not-updated': {
    id: 'toc-field-not-updated',
    label: 'Stale OOXML TOC Field Cache',
    summary:
      'Emits a real OOXML TOC field whose cached display paragraphs still show outdated working titles and stale page numbers.',
    whyItExists:
      'Authors rename chapters in Word without pressing F9 to update the TOC field; importers must trust the actual body headings over stale TOC cache text.',
    formatsAffected: ['docx'],
  },
  'no-structure-signals': {
    id: 'no-structure-signals',
    label: 'Zero Structure Signals (Expected: Warn)',
    summary:
      'Strips heading styles, outline levels, TOC blocks, page breaks, and chapter prefixes so the document carries no reliable structure signals.',
    whyItExists:
      'Exercises manifest expectedBehaviour: "warn" with structureSignals: ["none"] so Beuk can verify it warns users on truly unstructured manuscripts.',
    formatsAffected: ['docx', 'odt', 'rtf', 'md', 'txt'],
  },
};

export const TRAP_LIST: TrapDefinition[] = Object.values(TRAP_CATALOGUE);
