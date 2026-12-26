import type {
  ContentBlock,
  CorpusMode,
  CorpusSize,
  ExportFormatId,
  InlineRun,
  ListItem,
  ManuscriptDocument,
  ManuscriptLanguage,
  NormalizationSpecimenInfo,
  SeriesVolumeNumber,
  TableData,
  TextDirection,
} from '../types/manuscript';
import { GENERATOR_VERSION, MANIFEST_SCHEMA_VERSION, sha256Hex } from './determinism';
import { getLanguageOption } from './languagePacks';
import { isHandcraftedSaneLanguage } from './saneStoryBuilder';
import {
  computeManifestStructure,
  parseSeededMole,
  resolveProducerContext,
  SEEDED_MOLE_META,
  transformDocumentForLegacyFont,
  type ExpectedBehaviour,
  type ExpectedSection,
  type ManifestLegacyFontEncoding,
  type ProducerEmitOptions,
  type ProducerId,
  type StructureSignal,
  type TrapId,
} from './producers';
import { getScriptStressSpecimen } from './scriptSpecimens';

export type ManifestStyleFlag =
  | 'bold'
  | 'italic'
  | 'smallCaps'
  | 'allCaps'
  | 'underline'
  | 'dottedUnderline'
  | 'strike'
  | 'superscript'
  | 'subscript'
  | 'mono'
  | 'rtl';

export interface ManifestSectionCounts {
  characters: number;
  words: number;
  paragraphs: number;
}

export interface ManifestSection {
  id: string;
  kind: 'frontmatter' | 'chapter' | 'appendix' | 'bibliography' | 'index';
  numberLabel: string;
  heading: string;
  canonicalPlainText: string;
  counts: ManifestSectionCounts;
}

export interface ManifestFootnoteReference {
  sectionId: string;
  paragraphIndex: number;
  charOffset: number;
}

export interface ManifestFootnote {
  id: string;
  number: number;
  text: string;
  reference: ManifestFootnoteReference;
}

export interface ManifestNestedTable {
  row: number;
  col: number;
  id: string;
  rows: number;
  columns: number;
  cellTexts: string[][];
}

export interface ManifestTable {
  id: string;
  sectionId: string;
  caption: string;
  rows: number;
  columns: number;
  cellTexts: string[][];
  nestedTables: ManifestNestedTable[];
}

export interface ManifestListItem {
  id: string;
  depth: number;
  marker: string;
  text: string;
}

export interface ManifestList {
  id: string;
  sectionId: string;
  title?: string;
  items: ManifestListItem[];
}

export interface ManifestImage {
  plateId: string;
  file: string;
  alt: string;
  caption: string;
  figureNumber: string;
  sectionId: string;
  blockIndex: number;
  width: number;
  height: number;
  byteLength: number;
  sha256: string;
}

export interface ManifestSceneBreak {
  sectionId: string;
  blockIndex: number;
  glyph: string;
}

export interface ManifestEmphasisRun {
  sectionId: string;
  paragraphIndex: number;
  charOffset: number;
  length: number;
  text: string;
  styles: ManifestStyleFlag[];
}

export interface ManifestEquation {
  id: string;
  sectionId: string;
  numberLabel: string;
  title: string;
  latex: string;
  unicodeDisplay: string;
}

export interface ManifestFormatLimitation {
  format: ExportFormatId | 'pdf';
  cannotCarry: string[];
  notes: string;
}

export interface ManifestEmittedFile {
  filename: string;
  format: ExportFormatId | 'image';
  byteLength: number;
  sha256: string;
}

export interface BookManifest {
  schemaVersion: string;
  generatorVersion: string;
  mode?: CorpusMode;
  storySource?: 'handcrafted' | 'language-pack';
  producer: ProducerId;
  traps: TrapId[];
  legacyFontEncoding?: ManifestLegacyFontEncoding;
  seed: number;
  size: CorpusSize;
  volumeNumber: SeriesVolumeNumber;
  title: string;
  isbn: string;
  isFictionalIsbn: boolean;
  contentOrigin: 'machine-generated-test-corpus';
  languages: ManuscriptLanguage[];
  bcp47: string;
  scripts: string[];
  direction: TextDirection;
  expectedSections: ExpectedSection[];
  expectedChapterCount: number;
  structureSignals: StructureSignal[];
  expectedBehaviour: ExpectedBehaviour;
  normalizationSpecimens: NormalizationSpecimenInfo[];
  totals: {
    sections: number;
    paragraphs: number;
    words: number;
    characters: number;
    footnotes: number;
    tables: number;
    nestedTables: number;
    lists: number;
    listItems: number;
    images: number;
    sceneBreaks: number;
    emphasisRuns: number;
    equations: number;
  };
  sections: ManifestSection[];
  footnotes: ManifestFootnote[];
  tables: ManifestTable[];
  lists: ManifestList[];
  images: ManifestImage[];
  sceneBreaks: ManifestSceneBreak[];
  emphasisRuns: ManifestEmphasisRun[];
  equations: ManifestEquation[];
  formatLimitations: Record<ExportFormatId | 'pdf', ManifestFormatLimitation>;
  files: ManifestEmittedFile[];
}

export const FORMAT_LIMITATIONS: Record<ExportFormatId | 'pdf', ManifestFormatLimitation> = {
  docx: {
    format: 'docx',
    cannotCarry: [
      'css-dropcap-float',
      'raw-nfd-if-word-normalizes',
    ],
    notes: 'OOXML carries headings, native footnotes (word/footnotes.xml), nested tables, multi-level custom lists, embedded raster plates, OMML equations, and inline runs (bold/italic/smallCaps/super/sub/rtl). Running headers/footers live in header*.xml/footer*.xml.',
  },
  odt: {
    format: 'odt',
    cannotCarry: [
      'omml-math-object',
      'dotted-underline-distinct-from-solid',
    ],
    notes: 'ODF 1.3 carries headings, native <text:note> footnotes, nested tables, custom bullet list styles, embedded Pictures/, and inline text spans. Equations are represented as Unicode display strings rather than embedded StarMath/MathML objects.',
  },
  epub: {
    format: 'epub',
    cannotCarry: [
      'print-running-headers',
      'page-number-fields',
    ],
    notes: 'EPUB 3.0 carries XHTML sections, semantic epub:type footnotes, MathML 3.0 equations, nested HTML tables, custom list markers, bidi dir attributes, and relative image assets.',
  },
  html: {
    format: 'html',
    cannotCarry: [
      'print-running-headers',
      'page-number-fields',
    ],
    notes: 'Standalone HTML5 carries full structure, linked footnotes, MathML 3.0 equations, nested tables, custom lists, bidi attributes, and base64-embedded raster plates.',
  },
  rtf: {
    format: 'rtf',
    cannotCarry: [
      'mathml-or-omml-tree',
      'semantic-figure-alt-text',
    ],
    notes: 'RTF 1.9 carries headings, native \\footnote groups, nested tables (\\nesttableprops/\\nestrow), custom bullet lists, \\jpegblip images, inline emphasis, and signed 16-bit \\uN? Unicode escapes (surrogate pairs for SMP). Equations render as Unicode display lines; image alt text is not stored in \\pict.',
  },
  md: {
    format: 'md',
    cannotCarry: [
      'native-small-caps-syntax',
      'native-merged-or-nested-table-syntax',
      'native-underline-or-bidi-syntax',
      'embedded-binary-images',
      'running-headers',
    ],
    notes: 'GFM/Pandoc Markdown uses raw inline HTML fallbacks for small caps, underline, rtl spans, and complex/nested tables; images are linked via relative paths (images/*.jpg) rather than embedded binaries; footnotes use [^fn-N] syntax.',
  },
  txt: {
    format: 'txt',
    cannotCarry: [
      'footnote-hyperlinks',
      'bold-italic-smallcaps-emphasis',
      'superscript-subscript-baseline',
      'nested-table-structure',
      'embedded-images',
      'bidi-markup-attributes',
      'mathml-or-omml-equations',
      'heading-hierarchy-markup',
    ],
    notes: 'UTF-8 plain text flattens all typography, renders tables as box-drawn ASCII/Unicode approximations (truncating wide cell text to 76 columns), replaces images with text placeholders, and prints footnotes inline as [N] with a section-end block.',
  },
  pdf: {
    format: 'pdf',
    cannotCarry: [
      'semantic-heading-tree-unless-tagged',
      'logical-table-and-nested-table-grid',
      'footnote-linkage',
      'list-nesting-semantics',
      'small-caps-vs-uppercase-distinction',
      'mathml-tree',
      'source-nfd-vs-nfc-distinction',
    ],
    notes: 'PDF is a fixed-layout visual format that loses logical document structure, table/list hierarchy, and footnote linkage during text extraction. Headless Chromium is not bundled in this environment; PDF is omitted unless generated externally.',
  },
};

const segmenterCache = new Map<string, Intl.Segmenter>();

function getWordSegmenter(bcp47: string): Intl.Segmenter {
  let seg = segmenterCache.get(bcp47);
  if (!seg) {
    seg = new Intl.Segmenter(bcp47, { granularity: 'word' });
    segmenterCache.set(bcp47, seg);
  }
  return seg;
}

/**
 * Counts words using Unicode UAX #29 word segmentation (Intl.Segmenter) so Latin,
 * Indic, Arabic, Hebrew, CJK, and unspaced Thai are segmented consistently.
 */
export function countUnicodeWords(text: string, bcp47: string): number {
  const nfc = text.normalize('NFC');
  if (!nfc.trim()) return 0;
  const seg = getWordSegmenter(bcp47);
  let count = 0;
  for (const part of seg.segment(nfc)) {
    if (part.isWordLike) count++;
  }
  return count;
}

/**
 * Counts Unicode scalar values (code points) in NFC-normalized text, excluding
 * newline separators between paragraphs.
 */
export function countUnicodeCharacters(text: string): number {
  const cleaned = text.normalize('NFC').replace(/\n/g, '');
  let count = 0;
  for (const _ch of cleaned) {
    count++;
  }
  return count;
}

function extractRunStyles(run: InlineRun): ManifestStyleFlag[] {
  const styles: ManifestStyleFlag[] = [];
  if (run.bold) styles.push('bold');
  if (run.italic) styles.push('italic');
  if (run.smallCaps) styles.push('smallCaps');
  if (run.allCaps) styles.push('allCaps');
  if (run.underline) styles.push('underline');
  if (run.dottedUnderline) styles.push('dottedUnderline');
  if (run.strike) styles.push('strike');
  if (run.superscript) styles.push('superscript');
  if (run.subscript) styles.push('subscript');
  if (run.mono) styles.push('mono');
  if (run.rtl) styles.push('rtl');
  return styles;
}

function runsToPlainNfc(runs: InlineRun[]): string {
  return runs
    .map((r) => r.text)
    .join('')
    .normalize('NFC');
}

function extractTableRecord(
  table: TableData,
  sectionId: string
): ManifestTable {
  const nestedTables: ManifestNestedTable[] = [];
  const cellTexts: string[][] = [];
  let maxCols = table.columnWidthsPct.length;

  table.rows.forEach((row, rIdx) => {
    const rowTexts: string[] = [];
    row.cells.forEach((cell, cIdx) => {
      rowTexts.push(runsToPlainNfc(cell.runs).trim());
      if (cell.nestedTable) {
        const sub = extractTableRecord(cell.nestedTable, sectionId);
        nestedTables.push({
          row: rIdx,
          col: cIdx,
          id: cell.nestedTable.id,
          rows: sub.rows,
          columns: sub.columns,
          cellTexts: sub.cellTexts,
        });
      }
    });
    if (rowTexts.length > maxCols) maxCols = rowTexts.length;
    cellTexts.push(rowTexts);
  });

  return {
    id: table.id,
    sectionId,
    caption: table.caption.normalize('NFC'),
    rows: table.rows.length,
    columns: maxCols,
    cellTexts,
    nestedTables,
  };
}

function flattenListItems(items: ListItem[]): ManifestListItem[] {
  const out: ManifestListItem[] = [];
  const walk = (nodes: ListItem[]) => {
    for (const item of nodes) {
      out.push({
        id: item.id,
        depth: item.level,
        marker: item.marker,
        text: runsToPlainNfc(item.runs).trim(),
      });
      if (item.children && item.children.length > 0) {
        walk(item.children);
      }
    }
  };
  walk(items);
  return out;
}

/**
 * Generates the ground-truth manifest.json object for a compiled ManuscriptDocument
 * and its emitted files.
 */
export function generateBookManifest(
  doc: ManuscriptDocument,
  emittedFiles: ManifestEmittedFile[] = [],
  producerOptions?: ProducerEmitOptions
): BookManifest {
  const ctx = resolveProducerContext(producerOptions, doc.metadata.languageCode);
  if (ctx.effectiveTraps.has('seeded-mole')) {
    const parsed = parseSeededMole(doc.config.size ?? doc.metadata.size ?? 'small');
    const structure = computeManifestStructure(doc, producerOptions);
    const bcp47 = SEEDED_MOLE_META.bcp47;
    const sections: ManifestSection[] = [];
    const sceneBreaks: ManifestSceneBreak[] = [];

    for (const slice of parsed.sections) {
      const canonicalPlainText = slice.paragraphs.join('\n').normalize('NFC');
      sections.push({
        id: slice.id,
        kind: slice.kind,
        numberLabel: slice.numberLabel,
        heading: slice.heading,
        canonicalPlainText,
        counts: {
          characters: countUnicodeCharacters(canonicalPlainText),
          words: countUnicodeWords(canonicalPlainText, bcp47),
          paragraphs: slice.paragraphs.length,
        },
      });
      for (const sb of slice.sceneBreaks) {
        sceneBreaks.push({
          sectionId: slice.id,
          blockIndex: sb.blockIndex,
          glyph: sb.glyph,
        });
      }
    }

    return {
      schemaVersion: MANIFEST_SCHEMA_VERSION,
      generatorVersion: GENERATOR_VERSION,
      producer: structure.producer,
      traps: structure.traps,
      seed: doc.metadata.seed ?? doc.config.seed ?? 42,
      size: doc.metadata.size ?? doc.config.size ?? 'full',
      volumeNumber: doc.metadata.volumeNumber ?? doc.config.volumeNumber ?? 1,
      title: SEEDED_MOLE_META.title,
      isbn: SEEDED_MOLE_META.isbn,
      isFictionalIsbn: true,
      contentOrigin: 'machine-generated-test-corpus',
      languages: [doc.metadata.languageCode],
      bcp47,
      scripts: ['Latin'],
      direction: SEEDED_MOLE_META.direction,
      expectedSections: structure.expectedSections,
      expectedChapterCount: structure.expectedChapterCount,
      structureSignals: structure.structureSignals,
      expectedBehaviour: structure.expectedBehaviour,
      normalizationSpecimens: [],
      totals: {
        sections: sections.length,
        paragraphs: sections.reduce((acc, s) => acc + s.counts.paragraphs, 0),
        words: sections.reduce((acc, s) => acc + s.counts.words, 0),
        characters: sections.reduce((acc, s) => acc + s.counts.characters, 0),
        footnotes: 0,
        tables: 0,
        nestedTables: 0,
        lists: 0,
        listItems: 0,
        images: 0,
        sceneBreaks: sceneBreaks.length,
        emphasisRuns: 0,
        equations: 0,
      },
      sections,
      footnotes: [],
      tables: [],
      lists: [],
      images: [],
      sceneBreaks,
      emphasisRuns: [],
      equations: [],
      formatLimitations: FORMAT_LIMITATIONS,
      files: emittedFiles,
    };
  }

  const lang = doc.metadata.languageCode;
  const langOpt = getLanguageOption(lang);
  const scriptSpec = getScriptStressSpecimen(lang);
  const bcp47 = doc.metadata.language || langOpt.bcp47;

  const sections: ManifestSection[] = [];
  const footnoteRefMap = new Map<string, ManifestFootnoteReference>();
  const tables: ManifestTable[] = [];
  const lists: ManifestList[] = [];
  const images: ManifestImage[] = [];
  const sceneBreaks: ManifestSceneBreak[] = [];
  const emphasisRuns: ManifestEmphasisRun[] = [];
  const equations: ManifestEquation[] = [];

  for (const sec of doc.sections) {
    const paragraphs: string[] = [];

    const recordRunsParagraph = (runs: InlineRun[], prefixText = '', prefixStyles: ManifestStyleFlag[] = []) => {
      const paragraphIndex = paragraphs.length;
      let cursor = 0;
      let fullText = '';

      if (prefixText) {
        const normPrefix = prefixText.normalize('NFC');
        if (prefixStyles.length > 0 && normPrefix.length > 0) {
          emphasisRuns.push({
            sectionId: sec.id,
            paragraphIndex,
            charOffset: 0,
            length: normPrefix.length,
            text: normPrefix,
            styles: prefixStyles,
          });
        }
        fullText += normPrefix;
        cursor += normPrefix.length;
      }

      for (const run of runs) {
        const normText = run.text.normalize('NFC');
        const styles = extractRunStyles(run);
        if (styles.length > 0 && normText.length > 0) {
          emphasisRuns.push({
            sectionId: sec.id,
            paragraphIndex,
            charOffset: cursor,
            length: normText.length,
            text: normText,
            styles,
          });
        }
        fullText += normText;
        cursor += normText.length;

        if (run.footnoteId && !footnoteRefMap.has(run.footnoteId)) {
          footnoteRefMap.set(run.footnoteId, {
            sectionId: sec.id,
            paragraphIndex,
            charOffset: cursor,
          });
        }
      }

      const trimmed = fullText.trim();
      if (trimmed.length > 0) {
        paragraphs.push(trimmed);
      }
    };

    const recordSimpleLine = (raw: string) => {
      const norm = raw.normalize('NFC').trim();
      if (norm.length > 0) paragraphs.push(norm);
    };

    const inspectTableFootnotes = (table: TableData, paraIndex: number) => {
      let cellOffset = 0;
      for (const row of table.rows) {
        for (const cell of row.cells) {
          for (const run of cell.runs) {
            cellOffset += run.text.normalize('NFC').length;
            if (run.footnoteId && !footnoteRefMap.has(run.footnoteId)) {
              footnoteRefMap.set(run.footnoteId, {
                sectionId: sec.id,
                paragraphIndex: paraIndex,
                charOffset: cellOffset,
              });
            }
          }
          if (cell.nestedTable) {
            inspectTableFootnotes(cell.nestedTable, paraIndex);
          }
        }
      }
    };

    sec.blocks.forEach((block: ContentBlock, blockIndex: number) => {
      switch (block.type) {
        case 'dropcap-paragraph':
          recordRunsParagraph(block.runs, block.leadIn, ['smallCaps']);
          break;
        case 'paragraph':
          recordRunsParagraph(block.runs);
          break;
        case 'subheading':
          recordSimpleLine(block.text);
          break;
        case 'field-report':
          recordSimpleLine(`${block.classification} | ${block.referenceCode} | ${block.station}`);
          for (const line of block.lines) {
            recordRunsParagraph(line);
          }
          break;
        case 'letter':
          recordSimpleLine(block.dateline);
          recordSimpleLine(block.salutation);
          for (const p of block.paragraphs) {
            recordRunsParagraph(p);
          }
          recordSimpleLine(`${block.signoff} ${block.signature}`);
          break;
        case 'blockquote':
          recordRunsParagraph(block.runs);
          if (block.attribution) recordSimpleLine(block.attribution);
          break;
        case 'list': {
          if (block.title) recordSimpleLine(block.title);
          const flatItems = flattenListItems(block.items);
          lists.push({
            id: block.id,
            sectionId: sec.id,
            ...(block.title ? { title: block.title.normalize('NFC') } : {}),
            items: flatItems,
          });
          const walkRuns = (nodes: ListItem[]) => {
            for (const item of nodes) {
              recordRunsParagraph(item.runs);
              if (item.children) walkRuns(item.children);
            }
          };
          walkRuns(block.items);
          break;
        }
        case 'table': {
          const tblRecord = extractTableRecord(block.table, sec.id);
          tables.push(tblRecord);
          const startIdx = paragraphs.length;
          recordSimpleLine(block.table.caption);
          for (const row of tblRecord.cellTexts) {
            recordSimpleLine(row.join(' | '));
          }
          for (const nested of tblRecord.nestedTables) {
            for (const nrow of nested.cellTexts) {
              recordSimpleLine(nrow.join(' | '));
            }
          }
          inspectTableFootnotes(block.table, startIdx);
          break;
        }
        case 'plate': {
          const plate = doc.plateMap[block.plateId];
          if (plate) {
            images.push({
              plateId: plate.id,
              file: `images/${plate.filename}`,
              alt: plate.alt.normalize('NFC'),
              caption: block.caption.normalize('NFC'),
              figureNumber: block.figureNumber.normalize('NFC'),
              sectionId: sec.id,
              blockIndex,
              width: plate.width,
              height: plate.height,
              byteLength: plate.pngBytes.byteLength,
              sha256: sha256Hex(plate.pngBytes),
            });
          }
          recordSimpleLine(`${block.figureNumber} — ${block.caption}`);
          break;
        }
        case 'equation':
          equations.push({
            id: block.id,
            sectionId: sec.id,
            numberLabel: block.numberLabel,
            title: block.title.normalize('NFC'),
            latex: block.latex,
            unicodeDisplay: block.unicodeDisplay.normalize('NFC'),
          });
          recordSimpleLine(`${block.title}: ${block.unicodeDisplay} ${block.numberLabel}`);
          if (block.notes) recordSimpleLine(block.notes);
          break;
        case 'bibliography-entry':
          recordSimpleLine(
            `${block.citeKey} ${block.authors} (${block.year}). ${block.title} ${block.publication} ${block.identifier}`
          );
          break;
        case 'index-group':
          recordSimpleLine(block.letter);
          for (const entry of block.entries) {
            recordSimpleLine(
              `${entry.term}, ${entry.locators.map((l) => l.label).join(', ')}`
            );
            if (entry.subentries) {
              for (const sub of entry.subentries) {
                recordSimpleLine(
                  `${sub.term}, ${sub.locators.map((l) => l.label).join(', ')}`
                );
              }
            }
          }
          break;
        case 'ornament':
          sceneBreaks.push({
            sectionId: sec.id,
            blockIndex,
            glyph: block.glyph,
          });
          break;
        case 'unicode-specimen':
          recordSimpleLine(`${block.title} (${block.scriptLabel})`);
          recordRunsParagraph(block.runs);
          recordSimpleLine(block.notes);
          break;
      }
    });

    const canonicalPlainText = paragraphs.join('\n').normalize('NFC');
    const heading = `${sec.numberLabel}: ${sec.title}`.normalize('NFC');

    sections.push({
      id: sec.id,
      kind: sec.kind,
      numberLabel: sec.numberLabel.normalize('NFC'),
      heading,
      canonicalPlainText,
      counts: {
        characters: countUnicodeCharacters(canonicalPlainText),
        words: countUnicodeWords(canonicalPlainText, bcp47),
        paragraphs: paragraphs.length,
      },
    });
  }

  const footnotes: ManifestFootnote[] = doc.footnotes.map((fn) => ({
    id: fn.id,
    number: fn.number,
    text: runsToPlainNfc(fn.runs).trim(),
    reference: footnoteRefMap.get(fn.id) ?? {
      sectionId: fn.chapterId,
      paragraphIndex: 0,
      charOffset: 0,
    },
  }));

  const totalBodyWords = sections.reduce((acc, s) => acc + s.counts.words, 0);
  const totalFootnoteWords = footnotes.reduce((acc, fn) => acc + countUnicodeWords(fn.text, bcp47), 0);
  const totalBodyChars = sections.reduce((acc, s) => acc + s.counts.characters, 0);
  const totalFootnoteChars = footnotes.reduce((acc, fn) => acc + countUnicodeCharacters(fn.text), 0);
  const totalNestedTables = tables.reduce((acc, t) => acc + t.nestedTables.length, 0);
  const totalListItems = lists.reduce((acc, l) => acc + l.items.length, 0);

  const scriptSet = new Set<string>([scriptSpec.scriptFamily]);
  if (doc.config.includeUnicodeEdgeCases) {
    scriptSet.add('Arabic');
    scriptSet.add('Hebrew');
    scriptSet.add('Latin');
  }

  const structure = computeManifestStructure(doc, producerOptions);
  const legacyFontMeta: ManifestLegacyFontEncoding | undefined = ctx.legacyFontEncoding
    ? (() => {
        const stats = transformDocumentForLegacyFont(doc, ctx.legacyFontEncoding);
        return {
          ...ctx.legacyFontEncoding,
          encodedDevanagariCodePoints: stats.encodedDevanagariCodePoints,
          samplePairs: stats.samplePairs,
        };
      })()
    : undefined;

  const isSaneMode = doc.config.mode === 'sane' || doc.metadata.mode === 'sane';

  return {
    schemaVersion: MANIFEST_SCHEMA_VERSION,
    generatorVersion: GENERATOR_VERSION,
    ...(isSaneMode
      ? {
          mode: 'sane' as const,
          storySource: isHandcraftedSaneLanguage(lang)
            ? ('handcrafted' as const)
            : ('language-pack' as const),
        }
      : {}),
    producer: structure.producer,
    traps: structure.traps,
    ...(legacyFontMeta ? { legacyFontEncoding: legacyFontMeta } : {}),
    seed: doc.metadata.seed ?? doc.config.seed ?? 42,
    size: doc.metadata.size ?? doc.config.size ?? 'full',
    volumeNumber: doc.metadata.volumeNumber ?? doc.config.volumeNumber ?? 1,
    title: doc.metadata.title.normalize('NFC'),
    isbn: doc.metadata.isbn,
    isFictionalIsbn: doc.metadata.isFictionalIsbn ?? true,
    contentOrigin: 'machine-generated-test-corpus',
    languages: [lang],
    bcp47,
    scripts: Array.from(scriptSet),
    direction: doc.metadata.direction,
    expectedSections: structure.expectedSections,
    expectedChapterCount: structure.expectedChapterCount,
    structureSignals: structure.structureSignals,
    expectedBehaviour: structure.expectedBehaviour,
    normalizationSpecimens: doc.normalizationSpecimens ?? [],
    totals: {
      sections: sections.length,
      paragraphs: sections.reduce((acc, s) => acc + s.counts.paragraphs, 0),
      words: totalBodyWords + totalFootnoteWords,
      characters: totalBodyChars + totalFootnoteChars,
      footnotes: footnotes.length,
      tables: tables.length,
      nestedTables: totalNestedTables,
      lists: lists.length,
      listItems: totalListItems,
      images: images.length,
      sceneBreaks: sceneBreaks.length,
      emphasisRuns: emphasisRuns.length,
      equations: equations.length,
    },
    sections,
    footnotes,
    tables,
    lists,
    images,
    sceneBreaks,
    emphasisRuns,
    equations,
    formatLimitations: FORMAT_LIMITATIONS,
    files: emittedFiles,
  };
}
