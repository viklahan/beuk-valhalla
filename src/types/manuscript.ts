export type ExportFormatId = 'rtf' | 'docx' | 'odt' | 'html' | 'md' | 'txt' | 'epub';

export type InspectorFormatId = 'rtf' | 'docx' | 'odt' | 'html' | 'md' | 'txt';

export type ManuscriptLanguage =
  | 'en'
  | 'de'
  | 'zh'
  | 'zh-tw'
  | 'hi'
  | 'mr'
  | 'ja'
  | 'fr'
  | 'es'
  | 'ar'
  | 'ru'
  | 'ko'
  | 'he'
  | 'fa'
  | 'th'
  | 'vi'
  | 'bn'
  | 'el'
  | 'pt'
  | 'ta'
  | 'te'
  | 'kn'
  | 'ml'
  | 'gu'
  | 'pa'
  | 'or'
  | 'as'
  | 'ur'
  | 'sa'
  | 'ks'
  | 'sd'
  | 'ne'
  | 'kok'
  | 'mai'
  | 'doi'
  | 'brx'
  | 'mni'
  | 'sat'
  | 'it'
  | 'nl'
  | 'pl'
  | 'sv'
  | 'da'
  | 'no'
  | 'fi'
  | 'cs'
  | 'hu'
  | 'ro'
  | 'uk'
  | 'bg'
  | 'hr'
  | 'sk'
  | 'sl'
  | 'lt'
  | 'lv'
  | 'et'
  | 'ca'
  | 'ga';

export const ALL_MANUSCRIPT_LANGUAGES: readonly ManuscriptLanguage[] = [
  'en',
  'de',
  'zh',
  'zh-tw',
  'hi',
  'mr',
  'ja',
  'fr',
  'es',
  'ar',
  'ru',
  'ko',
  'he',
  'fa',
  'th',
  'vi',
  'bn',
  'el',
  'pt',
  'ta',
  'te',
  'kn',
  'ml',
  'gu',
  'pa',
  'or',
  'as',
  'ur',
  'sa',
  'ks',
  'sd',
  'ne',
  'kok',
  'mai',
  'doi',
  'brx',
  'mni',
  'sat',
  'it',
  'nl',
  'pl',
  'sv',
  'da',
  'no',
  'fi',
  'cs',
  'hu',
  'ro',
  'uk',
  'bg',
  'hr',
  'sk',
  'sl',
  'lt',
  'lv',
  'et',
  'ca',
  'ga',
] as const;

export type CorpusSize = 'small' | 'full';

export type CorpusMode = 'stress' | 'sane';

export type TextDirection = 'ltr' | 'rtl';

export type FootnoteDensityMode = 'standard' | 'stress1000';

export type SeriesVolumeNumber = 1 | 2 | 3;

export interface CharacterVolumeState {
  location: string;
  stationCode: string;
  aliasStatus: string;
  physicalState: string;
  carriedArtifacts: string[];
  knowledgeEarned: string;
  moralEvolution: string;
  keyChapterId: string;
}

export interface SeriesCharacterProfile {
  id: string;
  name: string;
  role: string;
  physicalTell: string;
  moralArcSummary: string;
  volumes: Record<SeriesVolumeNumber, CharacterVolumeState>;
}

export interface ChekhovArtifactArc {
  id: string;
  name: string;
  category: string;
  planted: { volume: SeriesVolumeNumber; chapterId: string; detail: string };
  escalated: { volume: SeriesVolumeNumber; chapterId: string; detail: string };
  payoff: { volume: SeriesVolumeNumber; chapterId: string; detail: string };
}

export interface VolumeHandoffBridge {
  fromVolume: SeriesVolumeNumber;
  toVolume: SeriesVolumeNumber;
  handoffTimestamp: string;
  handoffLocation: string;
  transitWindow: string;
  summary: string;
  falloutPoints: string[];
  carriedInventory: string[];
}

export interface BundleFormatSelection {
  rtf: boolean;
  docx: boolean;
  odt: boolean;
  html: boolean;
  md: boolean;
  txt: boolean;
  epub: boolean;
}

export interface StressTestConfig {
  language: ManuscriptLanguage;
  mode?: CorpusMode; // 'stress' (default torture/trap mode) | 'sane' (clean literary story, zero traps)
  size?: CorpusSize; // 'small' (3,000-5,000 words) | 'full' (~55,000+ words, default 'full')
  seed?: number; // Deterministic PRNG seed (default 42)
  volumeNumber: SeriesVolumeNumber;
  boxSetVolumes: SeriesVolumeNumber[];
  targetWordCount: number; // Used in 'full' mode (50000 - 120000, default 55000)
  includeNestedTables: boolean;
  includeDeepBullets: boolean;
  includeUnicodeEdgeCases: boolean;
  includeFootnotes: boolean;
  footnoteMode: FootnoteDensityMode;
  includeScholarlyApparatus: boolean; // Equations, numbered figures, cross-refs, bibliography & index
  includeEmbeddedPlates: boolean;
  includeRunningHeaders: boolean;
  includeDropCaps: boolean;
  formats: BundleFormatSelection;
}

export interface CrossReferenceTarget {
  targetId: string; // Bookmark / HTML anchor ID (e.g. 'fig-1-1', 'eq-2-1', 'bib-04', 'ch-05')
  targetSectionId: string; // Section ID containing the anchor (for EPUB cross-file links & preview jump)
  kind: 'chapter' | 'figure' | 'table' | 'equation' | 'citation' | 'index';
}

export interface InlineRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  dottedUnderline?: boolean;
  strike?: boolean;
  smallCaps?: boolean;
  allCaps?: boolean;
  superscript?: boolean;
  subscript?: boolean;
  mono?: boolean;
  rtl?: boolean;
  color?: 'default' | 'muted' | 'accent' | 'crimson';
  footnoteId?: string; // If present, attaches a footnote reference immediately after text
  xref?: CrossReferenceTarget; // If present, renders text as an internal cross-reference link
}

export interface ListItem {
  id: string;
  level: 0 | 1 | 2 | 3;
  marker: string; // e.g. '◆', '◇', '❧', '▸'
  runs: InlineRun[];
  children?: ListItem[];
}

export interface TableCell {
  runs: InlineRun[];
  header?: boolean;
  align?: 'left' | 'center' | 'right';
  colSpan?: number;
  rowSpan?: number;
  shaded?: boolean;
  nestedTable?: TableData;
}

export interface TableRow {
  isHeader?: boolean;
  keepTogether?: boolean;
  cells: TableCell[];
}

export interface TableData {
  id: string;
  anchorId?: string;
  caption: string;
  columnWidthsPct: number[];
  rows: TableRow[];
  isNested?: boolean;
}

export interface FootnoteEntry {
  id: string;
  number: number;
  chapterId: string;
  runs: InlineRun[];
}

export interface IndexLocator {
  label: string;
  targetSectionId: string;
  targetId: string;
}

export interface IndexEntryItem {
  id: string;
  term: string;
  locators: IndexLocator[];
  subentries?: {
    term: string;
    locators: IndexLocator[];
  }[];
  seeAlso?: string;
}

export interface GeometricPlate {
  id: string;
  filename: string;
  mimeType: 'image/jpeg' | 'image/png';
  src: string;
  title: string;
  caption: string;
  alt: string;
  width: number;
  height: number;
  inlineSpot?: boolean;
  pngBytes: Uint8Array;
  base64: string;
  dataUrl: string;
  isLoaded: boolean;
}

export type ContentBlock =
  | {
      type: 'dropcap-paragraph';
      id: string;
      leadIn: string; // First 3-5 words rendered in small caps
      runs: InlineRun[];
    }
  | {
      type: 'paragraph';
      id: string;
      runs: InlineRun[];
      indent?: boolean;
    }
  | {
      type: 'subheading';
      id: string;
      text: string;
      level: 2 | 3;
    }
  | {
      type: 'field-report';
      id: string;
      classification: string;
      referenceCode: string;
      timestamp: string;
      station: string;
      lines: InlineRun[][];
    }
  | {
      type: 'letter';
      id: string;
      dateline: string;
      salutation: string;
      paragraphs: InlineRun[][];
      signoff: string;
      signature: string;
    }
  | {
      type: 'blockquote';
      id: string;
      runs: InlineRun[];
      attribution?: string;
    }
  | {
      type: 'list';
      id: string;
      title?: string;
      items: ListItem[];
    }
  | {
      type: 'table';
      id: string;
      table: TableData;
    }
  | {
      type: 'plate';
      id: string;
      anchorId?: string;
      plateId: string;
      figureNumber: string;
      caption: string;
    }
  | {
      type: 'equation';
      id: string;
      anchorId: string;
      numberLabel: string; // e.g. '(1.1)'
      title: string;
      latex: string;
      unicodeDisplay: string;
      mathMl: string;
      notes?: string;
    }
  | {
      type: 'bibliography-entry';
      id: string;
      anchorId: string;
      citeKey: string; // e.g. '[Lindholm 1961]'
      authors: string;
      year: string;
      title: string;
      publication: string;
      identifier: string;
    }
  | {
      type: 'index-group';
      id: string;
      letter: string;
      entries: IndexEntryItem[];
    }
  | {
      type: 'ornament';
      id: string;
      glyph: string;
    }
  | {
      type: 'unicode-specimen';
      id: string;
      title: string;
      scriptLabel: string;
      runs: InlineRun[];
      notes: string;
    };

export interface ChapterSection {
  id: string;
  kind: 'frontmatter' | 'chapter' | 'appendix' | 'bibliography' | 'index';
  numberLabel: string;
  title: string;
  runningHeader: string;
  dateline: string;
  location: string;
  wordCount: number;
  footnoteCount: number;
  tableCount: number;
  equationCount: number;
  figureCount: number;
  crossRefCount: number;
  hasNestedTable: boolean;
  hasDeepBullets: boolean;
  hasUnicodeEdgeCases: boolean;
  plateIds: string[];
  blocks: ContentBlock[];
}

export interface BookMetadata {
  title: string;
  subtitle: string;
  series: string;
  volumeNumber?: SeriesVolumeNumber;
  volumeRoman?: 'I' | 'II' | 'III';
  author: string;
  imprint: string;
  isbn: string;
  isFictionalIsbn?: boolean;
  edition: string;
  language: string;
  languageCode: ManuscriptLanguage;
  direction: TextDirection;
  publishedDate: string;
  seed?: number;
  size?: CorpusSize;
  mode?: CorpusMode;
}

export interface DocumentStats {
  totalWords: number;
  totalChapters: number;
  totalSections: number;
  totalParagraphs: number;
  totalFootnotes: number;
  totalTables: number;
  nestedTableCount: number;
  totalListItems: number;
  maxBulletDepth: number;
  totalPlates: number;
  totalFigures: number;
  totalPlateBytes: number;
  totalEquations: number;
  totalCrossRefs: number;
  totalBibliographyEntries: number;
  totalIndexEntries: number;
  unicodeSpecimenCount: number;
  fieldReportCount: number;
  letterCount: number;
}

export interface NormalizationSpecimenInfo {
  id: string;
  sectionId: string;
  blockId: string;
  nfcText: string;
  nfcCodePoints: string[];
  nfdText: string;
  nfdCodePoints: string[];
  notes: string;
}

export interface ManuscriptDocument {
  metadata: BookMetadata;
  config: StressTestConfig;
  sections: ChapterSection[];
  footnotes: FootnoteEntry[];
  footnoteMap: Record<string, FootnoteEntry>;
  plates: GeometricPlate[];
  plateMap: Record<string, GeometricPlate>;
  anchorSectionMap: Record<string, string>;
  normalizationSpecimens?: NormalizationSpecimenInfo[];
  stats: DocumentStats;
}

export interface ExportFileSummary {
  filename: string;
  format: string;
  bytes: number;
}

export interface ExportProgress {
  status: 'idle' | 'compiling' | 'complete' | 'error';
  stageLabel: string;
  percent: number;
  archiveName?: string;
  totalBytes?: number;
  wordCount?: number;
  files?: ExportFileSummary[];
  errorMessage?: string;
}
