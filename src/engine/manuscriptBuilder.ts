import {
  BookMetadata,
  ChapterSection,
  ContentBlock,
  DocumentStats,
  FootnoteEntry,
  GeometricPlate,
  InlineRun,
  ListItem,
  ManuscriptDocument,
  StressTestConfig,
  TableData,
} from '../types/manuscript';
import { getLanguagePack, LanguageStrings } from './languagePacks';
import {
  BIBLIOGRAPHY_ENTRIES,
  buildBibliographyBlocks,
  buildChapterEquationBlock,
  buildCriticalStressFootnote,
  buildIndexGroups,
  getScholarlyLabels,
} from './scholarlyData';
import {
  getVolumeInfo,
  SERIES_CHARACTERS,
  SERIES_TITLE_BY_LANG,
  VOLUME_1_CONTINUITY_BEATS,
  VOLUME_CHAPTER_LOCALIZED_TITLES,
  VOLUME_HANDOFF_BRIDGES,
} from './seriesData';

import { createSeededRng, FIXED_PUBLISHED_DATE } from './determinism';
import { buildScriptAndNormalizationBlocks } from './scriptSpecimens';
import { collapseManuscriptSpaces } from './spacing';

export const BOOK_METADATA: BookMetadata = getLanguagePack('en').metadata;

export const DEFAULT_CONFIG: StressTestConfig = {
  language: 'en',
  size: 'full',
  seed: 42,
  volumeNumber: 1,
  boxSetVolumes: [1, 2, 3],
  targetWordCount: 55000,
  includeNestedTables: true,
  includeDeepBullets: true,
  includeUnicodeEdgeCases: true,
  includeFootnotes: true,
  footnoteMode: 'standard',
  includeScholarlyApparatus: true,
  includeEmbeddedPlates: true,
  includeRunningHeaders: true,
  includeDropCaps: true,
  formats: {
    rtf: true,
    docx: true,
    odt: true,
    html: true,
    md: true,
    txt: true,
    epub: true,
  },
};

const DEVANAGARI_NUMERALS = ['१', '२', '३', '४', '५', '६', '७', '८', '९', '१०', '११', '१२'];
const BENGALI_NUMERALS = ['১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯', '১০', '১১', '১২'];
const GUJARATI_NUMERALS = ['૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯', '૧૦', '૧૧', '૧૨'];
const GURMUKHI_NUMERALS = ['੧', '੨', '੩', '੪', '੫', '੬', '੭', '੮', '੯', '੧੦', '੧੧', '੧੨'];
const ODIA_NUMERALS = ['୧', '୨', '୩', '୪', '୫', '୬', '୭', '୮', '୯', '୧୦', '୧୧', '୧୨'];
const TELUGU_NUMERALS = ['౧', '౨', '౩', '౪', '౫', '౬', '౭', '౮', '౯', '౧౦', '౧౧', '౧౨'];
const KANNADA_NUMERALS = ['೧', '೨', '೩', '೪', '೫', '೬', '೭', '೮', '೯', '೧೦', '೧೧', '೧೨'];
const MEETEI_NUMERALS = ['꯱', '꯲', '꯳', '꯴', '꯵', '꯶', '꯷', '꯸', '꯹', '꯱꯰', '꯱꯱', '꯱꯲'];
const OL_CHIKI_NUMERALS = ['᱑', '᱒', '᱓', '᱔', '᱕', '᱖', '᱗', '᱘', '᱙', '᱑᱐', '᱑᱑', '᱑᱒'];
const THAI_NUMERALS = ['๑', '๒', '๓', '๔', '๕', '๖', '๗', '๘', '๙', '๑๐', '๑๑', '๑๒'];
const PERSIAN_NUMERALS = ['۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹', '۱۰', '۱۱', '۱۲'];
const CJK_NUMERALS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
const PLATE_CYCLE = ['plate-01', 'plate-02', 'plate-03', 'plate-04', 'plate-05'] as const;

interface ChapterBaseSpec {
  id: string;
  num: number;
  roman: string;
  stationCode: string;
  protagonist: string;
  counterpart: string;
  plateId: string;
  unicodeScript?: {
    title: string;
    scriptLabel: string;
    runs: InlineRun[];
    notes: string;
  };
}

interface ResolvedChapter extends ChapterBaseSpec {
  title: string;
  dateline: string;
  location: string;
  artifact: string;
  transitDetail: string;
  leadIn: string;
  openingRest: string;
  figureNumber: string;
  figureAnchorId: string;
  continuityBeat: string;
  callbackLabel: string;
}

const CHAPTER_BASES: ChapterBaseSpec[] = [
  {
    id: 'ch-01',
    num: 1,
    roman: 'I',
    stationCode: 'VIE-04',
    protagonist: 'Henrik Lindholm',
    counterpart: 'Marta Kováč',
    plateId: 'plate-01',
    unicodeScript: {
      title: 'Intercept 01 — Cyrillic & Central European Diacritic Bearing Log',
      scriptLabel: 'Cyrillic + Latin Extended-A/B',
      runs: [
        { text: 'Decoded header: ', bold: true },
        { text: '«Сектор Дунай — Меридиан 16°22′14″ в.д.»', italic: true },
        { text: ' — cross-indexed by Marta Kováč (Brno / Łódź / Žilina / Győr) against plate №\u00A014‑B with non‑breaking hyphenation.' },
      ],
      notes: 'Tests UTF-16 signed 16-bit escapes (\\u1057?), Latin Extended-A diacritics, guillemets, prime/double-prime symbols, numero sign, and non-breaking spaces/hyphens.',
    },
  },
  {
    id: 'ch-02',
    num: 2,
    roman: 'II',
    stationCode: 'GRZ-02',
    protagonist: 'Henrik Lindholm',
    counterpart: 'Inspector Emil Varga',
    plateId: 'plate-03',
    unicodeScript: {
      title: 'Intercept 02 — Classical Greek Surveying Formulae & Subscript Notation',
      scriptLabel: 'Polytonic Greek + Math Operators',
      runs: [
        { text: 'Geodetic azimuth drift: ', bold: true },
        { text: 'Δλ = arctan(sin α · tan φ) ≈ 0.0042 rad', mono: true },
        { text: ' — annotated in margin as «τοπογραφικὴ ἀκρίβεια» with reference datum H' },
        { text: '0', subscript: true },
        { text: ' = 10' },
        { text: '3', superscript: true },
        { text: ' m (≥ 99.94% confidence).' },
      ],
      notes: 'Verifies polytonic Greek, mathematical symbols (Δ, ≈, ≥, ·), inline monospace runs, and paired superscript/subscript baseline shifts.',
    },
  },
  {
    id: 'ch-03',
    num: 3,
    roman: 'III',
    stationCode: 'TRS-07',
    protagonist: 'Marta Kováč',
    counterpart: 'Dr. Tomas Berek',
    plateId: 'plate-02',
  },
  {
    id: 'ch-04',
    num: 4,
    roman: 'IV',
    stationCode: 'VCE-01',
    protagonist: 'Dr. Tomas Berek',
    counterpart: 'Agent Nadine Orell',
    plateId: 'plate-05',
    unicodeScript: {
      title: 'Intercept 04 — Right-to-Left Diplomatic Pouch Endorsement',
      scriptLabel: 'Arabic + Hebrew RTL Bidirectional Runs',
      runs: [
        { text: 'Mediterranean routing stamp: ', bold: true },
        { text: 'أرشيف الخرائط البحرية — ميناء ترييستي', rtl: true },
        { text: ' / countersigned at Levant desk: ' },
        { text: 'תיק מיפוי ימי מס׳ 408', rtl: true },
        { text: ' (verified bi-directional embedding).' },
      ],
      notes: 'Stress-tests bidirectional (BiDi) text flow, RTF \\rtlch / \\ltrch switching, OOXML <w:rtl/>, HTML dir="rtl", and EPUB logical reading order.',
    },
  },
  {
    id: 'ch-05',
    num: 5,
    roman: 'V',
    stationCode: 'GTH-09',
    protagonist: 'Henrik Lindholm',
    counterpart: 'Agent Nadine Orell',
    plateId: 'plate-04',
  },
  {
    id: 'ch-06',
    num: 6,
    roman: 'VI',
    stationCode: 'ZRH-03',
    protagonist: 'Agent Nadine Orell',
    counterpart: 'Henrik Lindholm',
    plateId: 'plate-01',
    unicodeScript: {
      title: 'Intercept 06 — East Asian Hydrographic Relay & Devanagari Consignment',
      scriptLabel: 'CJK Ideographs + Devanagari Conjuncts + Ligatures',
      runs: [
        { text: 'Far East liaison cross-check: ', bold: true },
        { text: '海図測量局・第拾四号原版（1962年11月） / 子午线档案录' },
        { text: ' · Bombay/Pune archival relay: ' },
        { text: 'अध्याय ६ · प्रकरण ६ — क्षत्रिय, ज्ञानेश्वर, ऱ्हास, सूक्ष्ममापी।' },
        { text: ' · typographic ligatures: ' },
        { text: 'ﬁle ﬂow oﬃcial aﬄuent', italic: true },
        { text: '.' },
      ],
      notes: 'Verifies CJK Unicode ideographs, Devanagari conjunct clusters & matras, negative signed 16-bit RTF escapes, and precomposed typographic ligatures.',
    },
  },
  {
    id: 'ch-07',
    num: 7,
    roman: 'VII',
    stationCode: 'BRN-05',
    protagonist: 'Marta Kováč',
    counterpart: 'Dr. Tomas Berek',
    plateId: 'plate-02',
  },
  {
    id: 'ch-08',
    num: 8,
    roman: 'VIII',
    stationCode: 'BSL-08',
    protagonist: 'Dr. Tomas Berek',
    counterpart: 'Inspector Emil Varga',
    plateId: 'plate-03',
    unicodeScript: {
      title: 'Intercept 08 — Supplementary Multilingual Plane (SMP) Surrogate Pairs',
      scriptLabel: 'Unicode SMP (> U+FFFF) Math & Editorial Symbols',
      runs: [
        { text: 'Cipher tensor signature: ', bold: true },
        { text: 'ℳ(α, β) = ∑ 𝕏ₖ · 𝔽₂ → 𝕽³', mono: true },
        { text: ' · editorial register marks: ' },
        { text: '🜁 🜂 🜃 🜄' },
        { text: ' · verified UTF‑16 surrogate pair encoding.' },
      ],
      notes: 'Critical torture test: characters above U+FFFF require paired negative RTF \\u escapes (high + low surrogate) and proper UTF-8 4-byte encoding in XML/HTML/EPUB.',
    },
  },
  {
    id: 'ch-09',
    num: 9,
    roman: 'IX',
    stationCode: 'GVA-06',
    protagonist: 'Agent Nadine Orell',
    counterpart: 'Marta Kováč',
    plateId: 'plate-05',
  },
  {
    id: 'ch-10',
    num: 10,
    roman: 'X',
    stationCode: 'INN-10',
    protagonist: 'Henrik Lindholm',
    counterpart: 'Inspector Emil Varga',
    plateId: 'plate-04',
  },
  {
    id: 'ch-11',
    num: 11,
    roman: 'XI',
    stationCode: 'PRG-11',
    protagonist: 'Marta Kováč',
    counterpart: 'Henrik Lindholm',
    plateId: 'plate-01',
  },
  {
    id: 'ch-12',
    num: 12,
    roman: 'XII',
    stationCode: 'BER-12',
    protagonist: 'Henrik Lindholm',
    counterpart: 'Agent Nadine Orell',
    plateId: 'plate-02',
  },
];

// Multilingual word counter: counts space-delimited words, CJK word-equivalents, and Thai (no-space) word-equivalents
function countTextWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  const cjkMatches = trimmed.match(/[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/g);
  const cjkCount = cjkMatches ? cjkMatches.length : 0;

  const thaiMatches = trimmed.match(/[\u0E00-\u0E7F]/g);
  const thaiCount = thaiMatches ? thaiMatches.length : 0;

  const nonCluster = trimmed
    .replace(/[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u3000-\u303F\uFF00-\uFFEF\u0E00-\u0E7F]+/g, ' ')
    .trim();
  const spaceWords = nonCluster ? nonCluster.split(/\s+/).filter(Boolean).length : 0;

  return spaceWords + Math.ceil(cjkCount / 2) + Math.ceil(thaiCount / 4);
}

function countRunsWords(runs: InlineRun[]): number {
  let words = 0;
  for (const r of runs) {
    words += countTextWords(r.text);
  }
  return words;
}

function countRunsXrefs(runs: InlineRun[]): number {
  let count = 0;
  for (const r of runs) {
    if (r.xref) count++;
  }
  return count;
}

function countListWords(items: ListItem[]): number {
  let total = 0;
  for (const item of items) {
    total += countRunsWords(item.runs);
    if (item.children) total += countListWords(item.children);
  }
  return total;
}

function countTableWords(table: TableData): number {
  let total = countTextWords(table.caption);
  for (const row of table.rows) {
    for (const cell of row.cells) {
      total += countRunsWords(cell.runs);
      if (cell.nestedTable) total += countTableWords(cell.nestedTable);
    }
  }
  return total;
}

function countTableXrefs(table: TableData): number {
  let total = 0;
  for (const row of table.rows) {
    for (const cell of row.cells) {
      total += countRunsXrefs(cell.runs);
      if (cell.nestedTable) total += countTableXrefs(cell.nestedTable);
    }
  }
  return total;
}

function countBlockWords(block: ContentBlock): number {
  switch (block.type) {
    case 'dropcap-paragraph':
      return countTextWords(block.leadIn) + countRunsWords(block.runs);
    case 'paragraph':
      return countRunsWords(block.runs);
    case 'subheading':
      return countTextWords(block.text);
    case 'field-report':
      return (
        countTextWords(block.classification) +
        countTextWords(block.referenceCode) +
        countTextWords(block.timestamp) +
        countTextWords(block.station) +
        block.lines.reduce((acc, line) => acc + countRunsWords(line), 0)
      );
    case 'letter':
      return (
        countTextWords(block.dateline) +
        countTextWords(block.salutation) +
        countTextWords(block.signoff) +
        countTextWords(block.signature) +
        block.paragraphs.reduce((acc, p) => acc + countRunsWords(p), 0)
      );
    case 'blockquote':
      return (
        countRunsWords(block.runs) +
        (block.attribution ? countTextWords(block.attribution) : 0)
      );
    case 'list':
      return (
        (block.title ? countTextWords(block.title) : 0) +
        countListWords(block.items)
      );
    case 'table':
      return countTableWords(block.table);
    case 'plate':
      return countTextWords(block.figureNumber) + countTextWords(block.caption);
    case 'equation':
      return (
        countTextWords(block.title) +
        countTextWords(block.unicodeDisplay) +
        (block.notes ? countTextWords(block.notes) : 0)
      );
    case 'bibliography-entry':
      return (
        countTextWords(block.authors) +
        countTextWords(block.title) +
        countTextWords(block.publication) +
        countTextWords(block.identifier)
      );
    case 'index-group':
      return block.entries.reduce(
        (acc, e) =>
          acc +
          countTextWords(e.term) +
          e.locators.length +
          (e.subentries
            ? e.subentries.reduce((sa, s) => sa + countTextWords(s.term) + s.locators.length, 0)
            : 0),
        0
      );
    case 'ornament':
      return 0;
    case 'unicode-specimen':
      return (
        countTextWords(block.title) +
        countRunsWords(block.runs) +
        countTextWords(block.notes)
      );
  }
}

function countBlockXrefs(block: ContentBlock): number {
  switch (block.type) {
    case 'dropcap-paragraph':
    case 'paragraph':
    case 'blockquote':
    case 'unicode-specimen':
      return countRunsXrefs(block.runs);
    case 'field-report':
      return block.lines.reduce((acc, l) => acc + countRunsXrefs(l), 0);
    case 'letter':
      return block.paragraphs.reduce((acc, p) => acc + countRunsXrefs(p), 0);
    case 'table':
      return countTableXrefs(block.table);
    case 'index-group':
      return block.entries.reduce(
        (acc, e) =>
          acc +
          e.locators.length +
          (e.subentries ? e.subentries.reduce((sa, s) => sa + s.locators.length, 0) : 0),
        0
      );
    default:
      return 0;
  }
}

function buildFieldReport(
  bp: ResolvedChapter,
  pack: LanguageStrings,
  idx: number,
  fnId?: string
): ContentBlock {
  return {
    type: 'field-report',
    id: `${bp.id}-report-${idx}`,
    classification: idx % 2 === 0 ? pack.reportClassEven : pack.reportClassOdd,
    referenceCode: `${bp.stationCode}-TLX-${String(bp.num * 100 + idx * 13)}`,
    timestamp: bp.dateline,
    station: `${bp.location} (${bp.stationCode})`,
    lines: [
      [
        { text: pack.reportLabels.from, bold: true, mono: true },
        { text: `${bp.protagonist.toUpperCase()} / ${bp.stationCode}`, mono: true },
      ],
      [
        { text: pack.reportLabels.to, bold: true, mono: true },
        { text: `${bp.counterpart.toUpperCase()} / NORTHBRIDGE`, mono: true },
      ],
      [
        { text: pack.reportLabels.subj, bold: true, mono: true },
        { text: bp.artifact, mono: true },
        ...(fnId ? [{ text: '', footnoteId: fnId }] : []),
      ],
      [
        { text: pack.reportLabels.body, bold: true, mono: true },
        { text: pack.reportBodyTemplate(bp.transitDetail), mono: true },
      ],
      [
        { text: pack.reportLabels.redaction, bold: true, mono: true, color: 'crimson' },
        { text: pack.reportRedactionText, mono: true, strike: true, color: 'crimson' },
        { text: ' // END', mono: true },
      ],
    ],
  };
}

function buildEpistolaryLetter(
  bp: ResolvedChapter,
  pack: LanguageStrings,
  idx: number,
  fnId?: string
): ContentBlock {
  const firstName = bp.counterpart.split(' ')[0];
  const p2 = [...pack.letterPara2()];
  if (fnId) {
    p2.push({ text: '', footnoteId: fnId });
  }
  return {
    type: 'letter',
    id: `${bp.id}-letter-${idx}`,
    dateline: `${bp.location}, ${bp.dateline}`,
    salutation: pack.letterSalutation(firstName),
    paragraphs: [pack.letterPara1(bp.artifact), p2],
    signoff: pack.letterSignoff,
    signature: bp.protagonist,
  };
}

function buildDeepCustomList(
  bp: ResolvedChapter,
  pack: LanguageStrings,
  idx: number,
  fnId?: string
): ContentBlock {
  const items: ListItem[] = [
    {
      id: `${bp.id}-li-${idx}-1`,
      level: 0,
      marker: '◆',
      runs: [
        ...pack.listCopy.l0a(bp.stationCode, bp.artifact),
        ...(fnId ? [{ text: '', footnoteId: fnId }] : []),
      ],
      children: [
        {
          id: `${bp.id}-li-${idx}-1a`,
          level: 1,
          marker: '◇',
          runs: pack.listCopy.l1a,
          children: [
            {
              id: `${bp.id}-li-${idx}-1a1`,
              level: 2,
              marker: '❧',
              runs: pack.listCopy.l2a,
              children: [
                {
                  id: `${bp.id}-li-${idx}-1a1i`,
                  level: 3,
                  marker: '▸',
                  runs: pack.listCopy.l3a,
                },
                {
                  id: `${bp.id}-li-${idx}-1a1ii`,
                  level: 3,
                  marker: '▸',
                  runs: pack.listCopy.l3b,
                },
              ],
            },
          ],
        },
        {
          id: `${bp.id}-li-${idx}-1b`,
          level: 1,
          marker: '◇',
          runs: pack.listCopy.l1b(bp.transitDetail),
        },
      ],
    },
    {
      id: `${bp.id}-li-${idx}-2`,
      level: 0,
      marker: '◆',
      runs: pack.listCopy.l0b(bp.location),
      children: [
        {
          id: `${bp.id}-li-${idx}-2a`,
          level: 1,
          marker: '◇',
          runs: pack.listCopy.l1c(bp.protagonist, bp.counterpart),
        },
      ],
    },
  ];

  return {
    type: 'list',
    id: `${bp.id}-list-${idx}`,
    title: `${pack.listTitlePrefix} — ${bp.stationCode}`,
    items,
  };
}

function buildComplexTable(
  bp: ResolvedChapter,
  pack: LanguageStrings,
  includeNested: boolean,
  fnId?: string
): ContentBlock {
  const nestedSubTable: TableData | undefined = includeNested
    ? {
        id: `${bp.id}-nested-tbl`,
        caption: pack.tableCopy.nestedCaption,
        isNested: true,
        columnWidthsPct: [45, 55],
        rows: [
          {
            isHeader: true,
            cells: [
              { runs: [{ text: pack.tableCopy.nestedHeaders[0], bold: true }], header: true, shaded: true },
              { runs: [{ text: pack.tableCopy.nestedHeaders[1], bold: true }], header: true, align: 'right', shaded: true },
            ],
          },
          {
            cells: [
              { runs: [{ text: 'Lat. φ', mono: true }] },
              { runs: [{ text: '+0.42″', mono: true }], align: 'right' },
            ],
          },
          {
            cells: [
              { runs: [{ text: 'Lon. λ', mono: true }] },
              { runs: [{ text: '−3.85″', mono: true, color: 'crimson' }], align: 'right' },
            ],
          },
        ],
      }
    : undefined;

  const anchorId = `tbl-${bp.num}-1`;
  const table: TableData = {
    id: `${bp.id}-table-1`,
    anchorId,
    caption: pack.tableCopy.caption(bp.num, bp.location, bp.stationCode),
    columnWidthsPct: [16, 28, 34, 22],
    rows: [
      {
        isHeader: true,
        keepTogether: true,
        cells: [
          { runs: [{ text: pack.tableCopy.headers[0], bold: true }], header: true, shaded: true },
          { runs: [{ text: pack.tableCopy.headers[1], bold: true }], header: true, shaded: true },
          { runs: [{ text: pack.tableCopy.headers[2], bold: true }], header: true, shaded: true },
          { runs: [{ text: pack.tableCopy.headers[3], bold: true }], header: true, align: 'right', shaded: true },
        ],
      },
      {
        keepTogether: true,
        cells: [
          {
            runs: [{ text: `${bp.stationCode}-A`, mono: true, bold: true }],
            rowSpan: 2,
            shaded: true,
          },
          {
            runs: [
              { text: pack.tableCopy.primaryInspection, bold: true },
              { text: bp.location },
            ],
          },
          {
            runs: [
              { text: pack.tableCopy.examinedPrefix(bp.artifact) },
              ...(fnId ? [{ text: '', footnoteId: fnId }] : []),
            ],
            nestedTable: nestedSubTable,
          },
          {
            runs: [{ text: '00:45 hrs', mono: true }],
            align: 'right',
          },
        ],
      },
      {
        keepTogether: true,
        cells: [
          {
            runs: [
              { text: pack.tableCopy.secondaryWitness, italic: true },
              { text: bp.counterpart },
            ],
          },
          {
            runs: pack.tableCopy.confirmedChainLines,
          },
          {
            runs: [{ text: '±0.02 mm', mono: true }],
            align: 'right',
          },
        ],
      },
      {
        keepTogether: true,
        cells: [
          {
            runs: [{ text: `${bp.stationCode}-B`, mono: true, bold: true }],
          },
          {
            runs: [
              { text: pack.tableCopy.mergedSummary, bold: true },
              { text: bp.transitDetail, italic: true },
            ],
            colSpan: 2,
            shaded: true,
          },
          {
            runs: [{ text: pack.tableCopy.onClock, mono: true, bold: true, color: 'accent' }],
            align: 'right',
          },
        ],
      },
    ],
  };

  return {
    type: 'table',
    id: `${bp.id}-tbl-block`,
    table,
  };
}

function formatChapterLabel(pack: LanguageStrings, bp: ResolvedChapter): string {
  const code = pack.metadata.languageCode;
  if (code === 'zh' || code === 'zh-tw' || code === 'ja') {
    const cjkNum = CJK_NUMERALS[bp.num - 1] || String(bp.num);
    return `第${cjkNum}章`;
  }
  if (code === 'ko') {
    return `제${bp.num}장`;
  }
  if (
    code === 'hi' ||
    code === 'mr' ||
    code === 'sa' ||
    code === 'ne' ||
    code === 'kok' ||
    code === 'mai' ||
    code === 'doi' ||
    code === 'brx'
  ) {
    const devNum = DEVANAGARI_NUMERALS[bp.num - 1] || String(bp.num);
    return `${pack.chapterWord} ${devNum}`;
  }
  if (code === 'bn' || code === 'as') {
    const bnNum = BENGALI_NUMERALS[bp.num - 1] || String(bp.num);
    return `${pack.chapterWord} ${bnNum}`;
  }
  if (code === 'gu') {
    return `${pack.chapterWord} ${GUJARATI_NUMERALS[bp.num - 1] || String(bp.num)}`;
  }
  if (code === 'pa') {
    return `${pack.chapterWord} ${GURMUKHI_NUMERALS[bp.num - 1] || String(bp.num)}`;
  }
  if (code === 'or') {
    return `${pack.chapterWord} ${ODIA_NUMERALS[bp.num - 1] || String(bp.num)}`;
  }
  if (code === 'te') {
    return `${pack.chapterWord} ${TELUGU_NUMERALS[bp.num - 1] || String(bp.num)}`;
  }
  if (code === 'kn') {
    return `${pack.chapterWord} ${KANNADA_NUMERALS[bp.num - 1] || String(bp.num)}`;
  }
  if (code === 'ta' || code === 'ml') {
    return `${pack.chapterWord} ${bp.num}`;
  }
  if (code === 'mni') {
    return `${pack.chapterWord} ${MEETEI_NUMERALS[bp.num - 1] || String(bp.num)}`;
  }
  if (code === 'sat') {
    return `${pack.chapterWord} ${OL_CHIKI_NUMERALS[bp.num - 1] || String(bp.num)}`;
  }
  if (code === 'th') {
    const thNum = THAI_NUMERALS[bp.num - 1] || String(bp.num);
    return `${pack.chapterWord} ${thNum}`;
  }
  if (code === 'fa' || code === 'ur' || code === 'ks' || code === 'sd') {
    const faNum = PERSIAN_NUMERALS[bp.num - 1] || String(bp.num);
    return `${pack.chapterWord} ${faNum}`;
  }
  return `${pack.chapterWord} ${bp.roman}`;
}

export function buildManuscript(
  config: StressTestConfig,
  rawPlates: GeometricPlate[] = []
): ManuscriptDocument {
  const lang = config.language || 'en';
  const size = config.size ?? 'full';
  const seed = Number.isFinite(config.seed) ? Math.trunc(config.seed!) : 42;
  const rng = createSeededRng(seed);
  const seededSceneOffset = Math.floor(rng() * 1000);
  const seededParaOffset = Math.floor(rng() * 1000);
  const isSmall = size === 'small';

  const volumeNumber = config.volumeNumber || 1;
  const volInfo = getVolumeInfo(volumeNumber);
  const pack = getLanguagePack(lang);
  const scholarlyLabels = getScholarlyLabels(lang);

  const volumeMetadata: BookMetadata = {
    ...pack.metadata,
    title: volInfo.localizedTitle[lang] || pack.metadata.title,
    subtitle: volInfo.localizedSubtitle[lang] || pack.metadata.subtitle,
    series: `${SERIES_TITLE_BY_LANG[lang] || SERIES_TITLE_BY_LANG.en} · ${volInfo.localizedVolumeTag[lang]}`,
    volumeNumber,
    volumeRoman: volInfo.roman,
    isbn: volInfo.isbn,
    isFictionalIsbn: true,
    publishedDate: FIXED_PUBLISHED_DATE,
    seed,
    size,
    edition: `${pack.metadata.edition} · Vol. ${volInfo.roman}`,
  };

  // Localize plate titles/captions while preserving native JPEG bytes and metadata
  const plates: GeometricPlate[] = rawPlates.map((p) => {
    const loc = pack.plateCaptions[p.id];
    if (!loc) return p;
    return { ...p, title: loc.title, caption: loc.caption };
  });

  const plateMap: Record<string, GeometricPlate> = {};
  plates.forEach((p) => {
    plateMap[p.id] = p;
  });

  const smallDefaultPlateId = plateMap['plate-05']?.id || plates[0]?.id || 'plate-05';
  const activeChapterBases = isSmall ? CHAPTER_BASES.slice(0, 2) : CHAPTER_BASES;

  const resolvedChapters: ResolvedChapter[] = activeChapterBases.map((base, idx) => {
    const volSpec = volInfo.chapters?.[idx];
    const loc = pack.chapters[idx];
    const plateId = isSmall
      ? smallDefaultPlateId
      : volSpec?.plateId || base.plateId || PLATE_CYCLE[(idx + volumeNumber - 1) % PLATE_CYCLE.length];

    if (volSpec) {
      // Volumes II & III: distinct continuous itinerary, protagonists, artifacts, datelines & continuity beats
      const nativeVolTitles =
        volumeNumber === 2 || volumeNumber === 3
          ? VOLUME_CHAPTER_LOCALIZED_TITLES[volumeNumber]?.[lang]
          : undefined;
      const localizedTitle =
        lang === 'en'
          ? volSpec.title
          : nativeVolTitles?.[idx] || `${volSpec.title} · ${loc.title}`;
      return {
        ...base,
        stationCode: volSpec.stationCode,
        protagonist: volSpec.protagonist,
        counterpart: volSpec.counterpart,
        plateId,
        title: localizedTitle,
        dateline: volSpec.dateline,
        location: volSpec.location,
        artifact: volSpec.artifact,
        transitDetail: volSpec.transitDetail,
        leadIn: lang === 'en' ? volSpec.leadIn : loc.leadIn,
        openingRest:
          lang === 'en'
            ? volSpec.openingRest
            : `${loc.openingRest} (${volSpec.location} · ${volSpec.dateline} — ${volSpec.artifact}).`,
        figureNumber: `${pack.figurePrefix} ${base.num}.1`,
        figureAnchorId: `fig-${base.num}-1`,
        continuityBeat: volSpec.continuityBeat,
        callbackLabel: volSpec.callbackLabel,
      };
    }

    const vol1Cont = VOLUME_1_CONTINUITY_BEATS[base.num] || {
      beat: 'Series Continuity Anchor.',
      callbackLabel: 'Volume I Anchor',
    };

    return {
      ...base,
      plateId,
      title: loc.title,
      dateline: loc.dateline,
      location: loc.location,
      artifact: loc.artifact,
      transitDetail: loc.transitDetail,
      leadIn: loc.leadIn,
      openingRest: loc.openingRest,
      figureNumber: `${pack.figurePrefix} ${base.num}.1`,
      figureAnchorId: `fig-${base.num}-1`,
      continuityBeat: vol1Cont.beat,
      callbackLabel: vol1Cont.callbackLabel,
    };
  });

  const footnotes: FootnoteEntry[] = [];
  const footnoteMap: Record<string, FootnoteEntry> = {};

  const registerFootnote = (chapterId: string, runs: InlineRun[]): string | undefined => {
    if (!config.includeFootnotes) return undefined;
    const number = footnotes.length + 1;
    const id = `fn-${number}`;
    const entry: FootnoteEntry = { id, number, chapterId, runs };
    footnotes.push(entry);
    footnoteMap[id] = entry;
    return id;
  };

  const sections: ChapterSection[] = [];
  const isDenseFootnotes = !isSmall && config.includeFootnotes && config.footnoteMode === 'stress1000';
  const hasScholarly = config.includeScholarlyApparatus;

  const incomingBridge = VOLUME_HANDOFF_BRIDGES.find((b) => b.toVolume === volumeNumber);

  // 1. FRONT MATTER
  const frontBlocks: ContentBlock[] = [
    {
      type: 'subheading',
      id: 'fm-sub-1',
      level: 2,
      text: `${pack.frontMatterSubheading} — ${volInfo.localizedVolumeTag[lang]}`,
    },
    {
      type: 'paragraph',
      id: 'fm-p-1',
      runs: [
        { text: `${volumeMetadata.title} `, bold: true },
        { text: `(${volumeMetadata.series} · ${volInfo.timelineSpan} · ISBN ${volumeMetadata.isbn}). `, italic: true },
        { text: pack.frontMatterIntro },
      ],
    },
    {
      type: 'subheading',
      id: 'fm-handoff-sub',
      level: 2,
      text: volInfo.handoffHeading,
    },
    {
      type: 'paragraph',
      id: 'fm-handoff-p',
      runs: [
        { text: `${volInfo.handoffIntro} ` },
        ...(incomingBridge
          ? [
              { text: `Handoff Window: ${incomingBridge.handoffTimestamp} at ${incomingBridge.handoffLocation}. `, bold: true },
              { text: `Carried Inventory: ${incomingBridge.carriedInventory.join(' · ')}.`, color: 'muted' as const },
            ]
          : [
              { text: `Master Timeline Span: ${volInfo.timelineSpan} (${volInfo.primaryRoute}).`, bold: true },
            ]),
      ],
    },
    {
      type: 'table',
      id: 'fm-roster-table',
      table: {
        id: 'tbl-fm-roster',
        anchorId: 'tbl-fm-roster',
        caption: `${pack.frontMatterRosterCaption} — Vol. ${volInfo.roman} Interconnected Continuity State`,
        columnWidthsPct: [20, 22, 42, 16],
        rows: [
          {
            isHeader: true,
            keepTogether: true,
            cells: [
              { runs: [{ text: pack.rosterHeaders[0], bold: true }], header: true, shaded: true },
              { runs: [{ text: pack.rosterHeaders[1], bold: true }], header: true, shaded: true },
              { runs: [{ text: pack.rosterHeaders[2], bold: true }], header: true, shaded: true },
              { runs: [{ text: pack.rosterHeaders[3], bold: true }], header: true, align: 'right', shaded: true },
            ],
          },
          ...SERIES_CHARACTERS.map((char, idx) => {
            const st = char.volumes[volumeNumber];
            return {
              keepTogether: true,
              cells: [
                { runs: [{ text: char.name, bold: true }], shaded: idx % 2 === 0 },
                { runs: [{ text: `${char.role} · ${st.aliasStatus}` }] },
                {
                  runs: [
                    { text: `${st.location}. `, bold: true },
                    { text: `${st.physicalState} Carried: ${st.carriedArtifacts[0]}.` },
                  ],
                },
                {
                  runs: [
                    {
                      text: st.stationCode,
                      mono: true,
                      color: 'accent' as const,
                      xref: {
                        targetId: st.keyChapterId,
                        targetSectionId: st.keyChapterId,
                        kind: 'chapter' as const,
                      },
                    },
                  ],
                  align: 'right' as const,
                },
              ],
            };
          }),
        ],
      },
    },
  ];

  // Numbered List of Figures cross-reference table in Front Matter (full mode)
  if (!isSmall && hasScholarly && config.includeEmbeddedPlates) {
    frontBlocks.push(
      {
        type: 'subheading',
        id: 'fm-lof-sub',
        level: 2,
        text: scholarlyLabels.listOfFiguresHeading,
      },
      {
        type: 'paragraph',
        id: 'fm-lof-intro',
        runs: [{ text: scholarlyLabels.listOfFiguresIntro }],
      },
      {
        type: 'table',
        id: 'fm-lof-table',
        table: {
          id: 'tbl-fm-lof',
          anchorId: 'tbl-fm-lof',
          caption: scholarlyLabels.listOfFiguresHeading,
          columnWidthsPct: [16, 22, 20, 42],
          rows: [
            {
              isHeader: true,
              keepTogether: true,
              cells: [
                { runs: [{ text: scholarlyLabels.listOfFiguresHeaders[0], bold: true }], header: true, shaded: true },
                { runs: [{ text: scholarlyLabels.listOfFiguresHeaders[1], bold: true }], header: true, shaded: true },
                { runs: [{ text: scholarlyLabels.listOfFiguresHeaders[2], bold: true }], header: true, shaded: true },
                { runs: [{ text: scholarlyLabels.listOfFiguresHeaders[3], bold: true }], header: true, shaded: true },
              ],
            },
            ...resolvedChapters.map((bp, i) => {
              const p = plateMap[bp.plateId];
              return {
                keepTogether: true,
                cells: [
                  {
                    runs: [
                      {
                        text: bp.figureNumber,
                        bold: true,
                        color: 'accent' as const,
                        xref: {
                          targetId: bp.figureAnchorId,
                          targetSectionId: bp.id,
                          kind: 'figure' as const,
                        },
                      },
                    ],
                    shaded: i % 2 === 0,
                  },
                  { runs: [{ text: p?.filename || `${bp.plateId}.jpg`, mono: true }] },
                  {
                    runs: [
                      {
                        text: formatChapterLabel(pack, bp),
                        color: 'accent' as const,
                        xref: { targetId: bp.id, targetSectionId: bp.id, kind: 'chapter' as const },
                      },
                    ],
                  },
                  { runs: [{ text: `${bp.location} — ${p?.title || bp.artifact}` }] },
                ],
              };
            }),
          ],
        },
      }
    );
  }

  frontBlocks.push({
    type: 'ornament',
    id: 'fm-orn',
    glyph: '❦ ❧ ❦',
  });

  // 2. APPENDIX A
  const appABlocks: ContentBlock[] = [
    {
      type: 'subheading',
      id: 'app-a-sub-1',
      level: 2,
      text: pack.appendixASubheading,
    },
    {
      type: 'paragraph',
      id: 'app-a-p-1',
      runs: [{ text: pack.appendixAIntro }],
    },
  ];

  const appAFn = !isSmall
    ? registerFootnote('app-a', pack.footnoteTemplates.appendixAFootnote)
    : undefined;

  appABlocks.push({
    type: 'table',
    id: 'app-a-mega-table',
    table: {
      id: 'tbl-app-a-master',
      anchorId: 'tbl-app-a-master',
      caption: pack.appendixATableCaption,
      columnWidthsPct: [14, 24, 38, 24],
      rows: [
        {
          isHeader: true,
          keepTogether: true,
          cells: [
            { runs: [{ text: pack.appendixATableHeaders[0], bold: true }], header: true, shaded: true },
            { runs: [{ text: pack.appendixATableHeaders[1], bold: true }], header: true, shaded: true },
            { runs: [{ text: pack.appendixATableHeaders[2], bold: true }], header: true, shaded: true },
            { runs: [{ text: pack.appendixATableHeaders[3], bold: true }], header: true, align: 'right', shaded: true },
          ],
        },
        ...resolvedChapters.map((bp, i) => ({
          keepTogether: true,
          cells: [
            { runs: [{ text: bp.stationCode, mono: true, bold: true }], shaded: i % 2 === 0 },
            { runs: [{ text: bp.dateline, mono: true }] },
            {
              runs: [
                { text: bp.artifact },
                ...(i === 0 && appAFn ? [{ text: '', footnoteId: appAFn }] : []),
              ],
              nestedTable:
                config.includeNestedTables && i % 4 === 0
                  ? {
                      id: `app-a-sub-${i}`,
                      caption: `Sub-audit ${bp.stationCode}`,
                      isNested: true,
                      columnWidthsPct: [50, 50],
                      rows: [
                        {
                          isHeader: true,
                          cells: [
                            { runs: [{ text: pack.tableCopy.nestedHeaders[0], bold: true }], header: true, shaded: true },
                            { runs: [{ text: pack.tableCopy.nestedHeaders[1], bold: true }], header: true, align: 'right' as const, shaded: true },
                          ],
                        },
                        {
                          cells: [
                            { runs: [{ text: `CH-${bp.num}A`, mono: true }] },
                            { runs: [{ text: `+0.${bp.num}4 kHz`, mono: true }], align: 'right' as const },
                          ],
                        },
                      ],
                    }
                  : undefined,
            },
            {
              runs: [{ text: `0x${(0x4a10 + i * 317).toString(16).toUpperCase()}`, mono: true }],
              align: 'right' as const,
            },
          ],
        })),
      ],
    },
  });

  // 3. APPENDIX B
  const appBBlocks: ContentBlock[] = [
    {
      type: 'subheading',
      id: 'app-b-sub-1',
      level: 2,
      text: pack.appendixBSubheading,
    },
    {
      type: 'paragraph',
      id: 'app-b-p-1',
      runs: [
        { text: 'Nested style stress sequence: ' },
        { text: 'Plain → ' },
        { text: 'Bold', bold: true },
        { text: ' → ' },
        { text: 'Italic', italic: true },
        { text: ' → ' },
        { text: 'Bold-Italic', bold: true, italic: true },
        { text: ' → ' },
        { text: 'Bold-Italic-Underline', bold: true, italic: true, underline: true },
        { text: ' → ' },
        { text: 'Strikethrough-Accent', strike: true, color: 'crimson' },
        { text: ' → ' },
        { text: 'Small Caps Lead-In', smallCaps: true },
        { text: ' → ' },
        { text: 'ALL CAPS DISPATCH', allCaps: true },
        { text: ' → ' },
        { text: 'Monospace_Token_0xFF', mono: true },
        { text: ' → H' },
        { text: '2', subscript: true },
        { text: 'SO' },
        { text: '4', subscript: true },
        { text: ' · E = mc' },
        { text: '2', superscript: true },
        { text: '.' },
      ],
    },
  ];

  if (config.includeUnicodeEdgeCases) {
    appBBlocks.push(
      {
        type: 'unicode-specimen',
        id: 'app-b-uni-1',
        title: 'Specimen U-01 — Pan-European Diacritics, Cyrillic & Polytonic Greek',
        scriptLabel: 'BMP Multilingual Stress',
        runs: [
          { text: 'Latin Extended: ', bold: true },
          { text: 'Příliš žluťoučký kůň úpěl ďábelské ódy · Zażółć gęślą jaźń · Crème brûlée · Façade · Übergrößenträger. ' },
          { text: 'Cyrillic: ', bold: true },
          { text: 'Съешь же ещё этих мягких французских булок, да выпей чаю. ' },
          { text: 'Greek: ', bold: true },
          { text: 'Τὰ πάντα ῥεῖ καὶ οὐδὲν μένει — Δφ = 14°28′51″.' },
        ],
        notes: 'Validates Windows-1252 fallback escaping vs. Unicode \\uN? codepoints across RTF 1.9, XML UTF-8, and EPUB XHTML.',
      },
      {
        type: 'unicode-specimen',
        id: 'app-b-uni-2',
        title: 'Specimen U-02 — Devanagari (Hindi & Marathi), CJK, Bidirectional RTL & SMP Surrogates',
        scriptLabel: 'Devanagari + CJK + BiDi + U+10000+ SMP',
        runs: [
          { text: 'Hindi (Devanagari): ', bold: true },
          { text: 'अध्याय १ — क्षत्रिय, ज्ञानेश्वर, प्रक्षेपण एवं सूक्ष्ममापी सत्यापन। ' },
          { text: 'Marathi (Devanagari): ', bold: true },
          { text: 'प्रकरण १ — अभिलेखीय पडताळणी, ळ-कार व ऱ्हास नोंदवही। ' },
          { text: 'Chinese & Japanese (CJK): ', bold: true },
          { text: '子午线档案录・第一章 / 活版印刷と電子書籍組版の整合性試験。 ' },
          { text: 'Arabic RTL: ', bold: true },
          { text: 'مختبر التحقق من تنسيق الكتب الرقمية لعام ١٩٦٢', rtl: true },
          { text: ' · SMP Surrogates: ', bold: true },
          { text: '𝒜ℬ𝒞 𝕏𝕐ℤ 𝕬𝕭𝕮 𝄞 🜁 ❖ ❦ ❧' },
        ],
        notes: 'Confirms converters preserve Devanagari conjuncts/virama, CJK wrapping, BiDi RTL, and 4-byte UTF-8 / UTF-16 surrogate pairs.',
      }
    );
  }

  const scriptSpec = buildScriptAndNormalizationBlocks(lang, 'app-b');
  if (config.includeUnicodeEdgeCases) {
    appBBlocks.push(...scriptSpec.blocks);
  }

  if (config.includeDeepBullets && !isSmall) {
    appBBlocks.push(buildDeepCustomList(resolvedChapters[resolvedChapters.length - 1], pack, 99));
  }

  if (!isSmall && config.includeEmbeddedPlates && plateMap['plate-03']) {
    appBBlocks.push({
      type: 'plate',
      id: 'app-b-plate',
      anchorId: 'fig-b-1',
      plateId: 'plate-03',
      figureNumber: `${pack.figurePrefix} B.1`,
      caption: plateMap['plate-03'].caption,
    });
  }

  // 4. BIBLIOGRAPHY & INDEX BACK MATTER (full mode)
  const bibBlocks: ContentBlock[] =
    !isSmall && hasScholarly
      ? [
          {
            type: 'subheading',
            id: 'bib-sub-1',
            level: 2,
            text: scholarlyLabels.bibliographySubheading,
          },
          {
            type: 'paragraph',
            id: 'bib-intro',
            runs: [{ text: scholarlyLabels.bibliographyIntro }],
          },
          ...buildBibliographyBlocks(),
        ]
      : [];

  const indexBlocks: ContentBlock[] =
    !isSmall && hasScholarly
      ? [
          {
            type: 'subheading',
            id: 'idx-sub-1',
            level: 2,
            text: scholarlyLabels.indexSubheading,
          },
          {
            type: 'paragraph',
            id: 'idx-intro',
            runs: [{ text: scholarlyLabels.indexIntro }],
          },
          ...buildIndexGroups(lang),
        ]
      : [];

  const fixedNonChapterWords =
    frontBlocks.reduce((acc, b) => acc + countBlockWords(b), 0) +
    (isSmall ? 0 : appABlocks.reduce((acc, b) => acc + countBlockWords(b), 0)) +
    appBBlocks.reduce((acc, b) => acc + countBlockWords(b), 0) +
    bibBlocks.reduce((acc, b) => acc + countBlockWords(b), 0) +
    indexBlocks.reduce((acc, b) => acc + countBlockWords(b), 0);

  const targetWords = isSmall ? 3600 : Math.max(50000, config.targetWordCount);
  const bodyTarget = isDenseFootnotes
    ? Math.max(40000, targetWords - 15000)
    : targetWords;
  const targetPerChapter = Math.max(
    isSmall ? 950 : 2500,
    Math.ceil((bodyTarget - fixedNonChapterWords + (isSmall ? 100 : 400)) / resolvedChapters.length)
  );

  // Push Front Matter
  sections.push({
    id: 'front-matter',
    kind: 'frontmatter',
    numberLabel: pack.frontMatterLabel,
    title: `${pack.frontMatterTitle} · Vol. ${volInfo.roman}`,
    runningHeader: volumeMetadata.title,
    dateline: `${volInfo.timelineSpan} · ${volumeMetadata.edition}`,
    location: volumeMetadata.imprint,
    wordCount: frontBlocks.reduce((acc, b) => acc + countBlockWords(b), 0),
    footnoteCount: 0,
    tableCount: !isSmall && hasScholarly && config.includeEmbeddedPlates ? 2 : 1,
    equationCount: 0,
    figureCount: 0,
    crossRefCount: frontBlocks.reduce((acc, b) => acc + countBlockXrefs(b), 0),
    hasNestedTable: false,
    hasDeepBullets: false,
    hasUnicodeEdgeCases: false,
    plateIds: [],
    blocks: frontBlocks,
  });

  const joinSpace =
    lang === 'ja' || lang === 'zh' || lang === 'zh-tw' || lang === 'th' ? '' : ' ';

  // Build all 12 Chapters
  for (const bp of resolvedChapters) {
    const blocks: ContentBlock[] = [];
    const chPlateIds: string[] = [];
    let chFootnotes = 0;
    let chTables = 0;
    let chEquations = 0;
    let chFigures = 0;
    let chHasNested = false;
    let chHasBullets = false;
    let chHasUnicode = false;

    const addFn = (runs: InlineRun[]) => {
      const id = registerFootnote(bp.id, runs);
      if (id) chFootnotes++;
      return id;
    };

    const openFn = addFn(
      pack.footnoteTemplates.chapterAnchor(bp.roman, bp.dateline, bp.location, bp.transitDetail)
    );

    if (config.includeDropCaps) {
      blocks.push({
        type: 'dropcap-paragraph',
        id: `${bp.id}-open`,
        leadIn: bp.leadIn,
        runs: [
          { text: `${joinSpace}${bp.openingRest}` },
          ...(openFn ? [{ text: '', footnoteId: openFn }] : []),
        ],
      });
    } else {
      blocks.push({
        type: 'paragraph',
        id: `${bp.id}-open`,
        runs: [
          { text: `${bp.leadIn}${joinSpace}${bp.openingRest}` },
          ...(openFn ? [{ text: '', footnoteId: openFn }] : []),
        ],
      });
    }

    // Interconnected Series Continuity & Character Tell Beat
    const leadProfile = SERIES_CHARACTERS.find((c) => c.name === bp.protagonist);
    const counterpartProfile = SERIES_CHARACTERS.find((c) => c.name === bp.counterpart);
    const leadState = leadProfile?.volumes[volumeNumber];
    blocks.push({
      type: 'paragraph',
      id: `${bp.id}-continuity`,
      indent: true,
      runs: [
        { text: `[Vol. ${volInfo.roman} · ${bp.callbackLabel}] `, bold: true, color: 'accent' },
        { text: `${bp.continuityBeat} ` },
        ...(leadProfile && leadState
          ? [
              { text: `${leadProfile.name} `, bold: true },
              {
                text: `(${leadState.aliasStatus}; active tell: ${leadProfile.physicalTell}) carries ${leadState.carriedArtifacts[0]} while coordinating with `,
              },
              { text: `${counterpartProfile?.name || bp.counterpart}.`, italic: true },
            ]
          : []),
      ],
    });

    // Core 4 narrative beats
    const beatFnBuilders = [
      (beat: number) => addFn(pack.footnoteTemplates.archivalRef(bp.stationCode, beat)),
      () => addFn(pack.footnoteTemplates.typographicAudit),
      () => addFn(pack.footnoteTemplates.custodyEntry(bp.artifact)),
      () => addFn(pack.footnoteTemplates.cartographicPrecision),
    ];

    pack.coreBeats.forEach((beatGen, beatIdx) => {
      if (beatIdx === 2) {
        blocks.push({
          type: 'ornament',
          id: `${bp.id}-orn-core-${beatIdx}`,
          glyph: '❦ ❧ ❦',
        });
      }
      const fnId = beatFnBuilders[beatIdx](beatIdx);
      const paraRunsList = beatGen({
        roman: bp.roman,
        num: bp.num,
        stationCode: bp.stationCode,
        location: bp.location,
        protagonist: bp.protagonist,
        counterpart: bp.counterpart,
        artifact: bp.artifact,
        transitDetail: bp.transitDetail,
        beat: beatIdx,
        fnId,
      });

      paraRunsList.forEach((runs, pIdx) => {
        blocks.push({
          type: 'paragraph',
          id: `${bp.id}-p-${beatIdx}-${pIdx}`,
          indent: true,
          runs,
        });
        if (beatIdx === 1 && pIdx === 0) {
          blocks.push({
            type: 'blockquote',
            id: `${bp.id}-bq-${beatIdx}`,
            runs: [{ text: pack.quoteText }],
            attribution: pack.quoteAttribution(bp.roman, beatIdx + 2),
          });
        }
      });
    });

    // Display Equation 1 + Inline Cross-References paragraph
    if (hasScholarly) {
      const eq1 = buildChapterEquationBlock(bp.num, bp.id, 1, lang);
      blocks.push(eq1);
      chEquations++;

      const bibA = BIBLIOGRAPHY_ENTRIES[(bp.num - 1) % BIBLIOGRAPHY_ENTRIES.length];
      const bibB = BIBLIOGRAPHY_ENTRIES[(bp.num + 5) % BIBLIOGRAPHY_ENTRIES.length];
      const nextCh = resolvedChapters[bp.num % resolvedChapters.length];
      const nextChLabel = formatChapterLabel(pack, nextCh);
      const xrefFn = addFn(
        buildCriticalStressFootnote({
          stationCode: bp.stationCode,
          chapterNum: bp.num,
          chapterId: bp.id,
          sceneIdx: 0,
          paraIdx: 0,
          noteSlot: 1,
          location: bp.location,
          artifact: bp.artifact,
          figurePrefix: pack.figurePrefix,
          lang,
        })
      );

      blocks.push({
        type: 'paragraph',
        id: `${bp.id}-xref-1`,
        indent: true,
        runs: [
          { text: `${scholarlyLabels.crossRefLead(eq1.numberLabel, bp.figureNumber, `${pack.tablePrefix} ${bp.num}.1`, bibA.citeKey)} `, bold: true },
          { text: `${scholarlyLabels.seeWord} ` },
          {
            text: `${scholarlyLabels.equationAbbr} ${eq1.numberLabel}`,
            color: 'accent',
            xref: { targetId: eq1.anchorId, targetSectionId: bp.id, kind: 'equation' },
          },
          { text: ', ' },
          ...(config.includeEmbeddedPlates
            ? [
                {
                  text: bp.figureNumber,
                  color: 'accent' as const,
                  xref: { targetId: bp.figureAnchorId, targetSectionId: bp.id, kind: 'figure' as const },
                },
                { text: ', ' },
              ]
            : []),
          {
            text: `${pack.tablePrefix} ${bp.num}.1`,
            color: 'accent',
            xref: { targetId: `tbl-${bp.num}-1`, targetSectionId: bp.id, kind: 'table' },
          },
          { text: `, ${scholarlyLabels.seeWord} ` },
          {
            text: nextChLabel,
            color: 'accent',
            xref: { targetId: nextCh.id, targetSectionId: nextCh.id, kind: 'chapter' },
          },
          { text: ' — ' },
          {
            text: bibA.citeKey,
            color: 'accent',
            xref: { targetId: bibA.anchorId, targetSectionId: 'bibliography', kind: 'citation' },
          },
          { text: '; ' },
          {
            text: bibB.citeKey,
            color: 'accent',
            xref: { targetId: bibB.anchorId, targetSectionId: 'bibliography', kind: 'citation' },
          },
          { text: '.' },
          ...(xrefFn ? [{ text: '', footnoteId: xrefFn }] : []),
        ],
      });
    }

    // Teletype Field Report
    const repFn = addFn(pack.footnoteTemplates.teletypeNote(bp.stationCode));
    blocks.push(buildFieldReport(bp, pack, 1, repFn));

    // Numbered Archival Photograph Figure (1 in small mode on ch-01, 1 per chapter in full mode)
    const shouldEmbedPlateHere =
      config.includeEmbeddedPlates &&
      Boolean(plateMap[bp.plateId]) &&
      (!isSmall || bp.num === 1);
    if (shouldEmbedPlateHere) {
      const plate = plateMap[bp.plateId];
      blocks.push({
        type: 'plate',
        id: `${bp.id}-plate`,
        anchorId: bp.figureAnchorId,
        plateId: plate.id,
        figureNumber: bp.figureNumber,
        caption: `${plate.caption} (${bp.location} · ${bp.stationCode})`,
      });
      chPlateIds.push(plate.id);
      chFigures++;
    }

    // Complex Table
    const tblFn = addFn(pack.footnoteTemplates.tableNote(bp.num));
    const useNestedHere = config.includeNestedTables && (bp.num % 2 === 1 || bp.num === 12);
    blocks.push(buildComplexTable(bp, pack, useNestedHere, tblFn));
    chTables++;
    if (useNestedHere) chHasNested = true;

    // 4-Level Custom Bullet Hierarchy
    if (config.includeDeepBullets) {
      const listFn = addFn(pack.footnoteTemplates.listNote);
      blocks.push(buildDeepCustomList(bp, pack, 1, listFn));
      chHasBullets = true;
    }

    // Epistolary Letter
    const letterFn = isDenseFootnotes
      ? addFn(
          buildCriticalStressFootnote({
            stationCode: bp.stationCode,
            chapterNum: bp.num,
            chapterId: bp.id,
            sceneIdx: 0,
            paraIdx: 1,
            noteSlot: 2,
            location: bp.location,
            artifact: bp.artifact,
            figurePrefix: pack.figurePrefix,
            lang,
          })
        )
      : undefined;
    blocks.push(buildEpistolaryLetter(bp, pack, 1, letterFn));

    // Display Equation 2 per chapter (full mode)
    if (hasScholarly && !isSmall) {
      const eq2 = buildChapterEquationBlock(bp.num, bp.id, 2, lang);
      blocks.push(eq2);
      chEquations++;
    }

    // Extreme Unicode Specimen
    if (config.includeUnicodeEdgeCases && bp.unicodeScript) {
      blocks.push({
        type: 'unicode-specimen',
        id: `${bp.id}-unicode`,
        title: bp.unicodeScript.title,
        scriptLabel: bp.unicodeScript.scriptLabel,
        runs: bp.unicodeScript.runs,
        notes: bp.unicodeScript.notes,
      });
      chHasUnicode = true;
    }

    // Expand narrative scenes deterministically until chapter meets word target
    let currentWords = blocks.reduce((acc, b) => acc + countBlockWords(b), 0);
    let sceneIdx = 0;
    const minDenseChapterFootnotes = 86; // 86 * 12 = 1,032+ footnotes guaranteed in stress1000 mode!

    while (currentWords < targetPerChapter && sceneIdx < (isSmall ? 24 : 320)) {
      const subHeadingText = `${bp.roman}.${sceneIdx + 1} ${
        pack.sceneSubheadings[(bp.num + sceneIdx + seededSceneOffset) % pack.sceneSubheadings.length]
      }`;
      const subBlock: ContentBlock = {
        type: 'subheading',
        id: `${bp.id}-sc-${sceneIdx}-h`,
        level: 2,
        text: subHeadingText,
      };
      blocks.push(subBlock);
      currentWords += countBlockWords(subBlock);

      for (let p = 0; p < 4 && currentWords < targetPerChapter; p++) {
        const generator =
          pack.expansionParagraphs[
            (bp.num + sceneIdx + p + seededParaOffset) % pack.expansionParagraphs.length
          ];
        const runs = [
          ...generator({
            roman: bp.roman,
            num: bp.num,
            stationCode: bp.stationCode,
            location: bp.location,
            protagonist: bp.protagonist,
            counterpart: bp.counterpart,
            artifact: bp.artifact,
            transitDetail: bp.transitDetail,
            sceneIdx,
            paraIdx: p,
          }),
        ];

        // Inject periodic inline scholarly cross-references into expansion prose
        if (hasScholarly && p === 1 && sceneIdx % 2 === 0) {
          const refBib = BIBLIOGRAPHY_ENTRIES[(bp.num * 2 + sceneIdx) % BIBLIOGRAPHY_ENTRIES.length];
          const eqSlot = (sceneIdx % 2) + 1;
          runs.push(
            { text: ` (${scholarlyLabels.seeWord} ` },
            {
              text: `${scholarlyLabels.equationAbbr} (${bp.num}.${eqSlot})`,
              color: 'accent',
              xref: {
                targetId: `eq-${bp.num}-${eqSlot}`,
                targetSectionId: bp.id,
                kind: 'equation',
              },
            },
            { text: '; ' },
            {
              text: refBib.citeKey,
              color: 'accent',
              xref: {
                targetId: refBib.anchorId,
                targetSectionId: 'bibliography',
                kind: 'citation',
              },
            },
            { text: ')' }
          );
        }

        // Attach footnotes: standard mode (~80 total) vs 1,000+ Critical Stress mode (~1,080–1,140 total!)
        if (isDenseFootnotes) {
          if (chFootnotes < minDenseChapterFootnotes + 8) {
            const fn1 = addFn(
              buildCriticalStressFootnote({
                stationCode: bp.stationCode,
                chapterNum: bp.num,
                chapterId: bp.id,
                sceneIdx,
                paraIdx: p,
                noteSlot: 1,
                location: bp.location,
                artifact: bp.artifact,
                figurePrefix: pack.figurePrefix,
                lang,
              })
            );
            if (fn1) {
              // Place mid-paragraph when multiple runs exist, or at end
              const midIdx = runs.length > 2 ? 1 : runs.length - 1;
              runs.splice(midIdx + 1, 0, { text: '', footnoteId: fn1 });
            }
          }

          if ((p === 0 || p === 2) && chFootnotes < minDenseChapterFootnotes) {
            const fn2 = addFn(
              buildCriticalStressFootnote({
                stationCode: bp.stationCode,
                chapterNum: bp.num,
                chapterId: bp.id,
                sceneIdx,
                paraIdx: p,
                noteSlot: 2,
                location: bp.location,
                artifact: bp.artifact,
                figurePrefix: pack.figurePrefix,
                lang,
              })
            );
            if (fn2) {
              runs.push({ text: '', footnoteId: fn2 });
            }
          }
        } else if (p === 2 && sceneIdx % 3 === 0) {
          const scFn = addFn(
            pack.footnoteTemplates.sceneVerification(
              bp.stationCode,
              sceneIdx + 1,
              bp.num * 10 + sceneIdx
            )
          );
          if (scFn) {
            runs.push({ text: '', footnoteId: scFn });
          }
        }

        const pBlock: ContentBlock = {
          type: 'paragraph',
          id: `${bp.id}-sc-${sceneIdx}-p-${p}`,
          indent: p > 0,
          runs,
        };
        blocks.push(pBlock);
        currentWords += countBlockWords(pBlock);
      }

      if (sceneIdx % 4 === 1 && currentWords < targetPerChapter) {
        const rep = buildFieldReport(bp, pack, sceneIdx + 2);
        blocks.push(rep);
        currentWords += countBlockWords(rep);
      } else if (sceneIdx % 3 === 2 && currentWords < targetPerChapter) {
        blocks.push({
          type: 'ornament',
          id: `${bp.id}-sc-${sceneIdx}-orn`,
          glyph: sceneIdx % 2 === 0 ? '❦ ❧ ❦' : '❧ · ❧',
        });
      }

      sceneIdx++;
    }

    // Guarantee ≥ 86 footnotes per chapter in stress1000 mode (12 * 86 = 1,032+ footnotes across all languages)
    if (isDenseFootnotes && chFootnotes < minDenseChapterFootnotes) {
      const paraBlocks = blocks.filter(
        (b): b is Extract<ContentBlock, { type: 'paragraph' }> => b.type === 'paragraph'
      );
      let cursor = 0;
      let extraSlot = 3;
      while (chFootnotes < minDenseChapterFootnotes && paraBlocks.length > 0) {
        const targetP = paraBlocks[cursor % paraBlocks.length];
        const extraFn = addFn(
          buildCriticalStressFootnote({
            stationCode: bp.stationCode,
            chapterNum: bp.num,
            chapterId: bp.id,
            sceneIdx: cursor + 20,
            paraIdx: cursor % 4,
            noteSlot: extraSlot++,
            location: bp.location,
            artifact: bp.artifact,
            figurePrefix: pack.figurePrefix,
            lang,
          })
        );
        if (extraFn) {
          targetP.runs.push({ text: '', footnoteId: extraFn });
        }
        cursor++;
      }
    }

    const chLabel = formatChapterLabel(pack, bp);

    sections.push({
      id: bp.id,
      kind: 'chapter',
      numberLabel: chLabel,
      title: bp.title,
      runningHeader: `${chLabel}: ${bp.title}`,
      dateline: bp.dateline,
      location: bp.location,
      wordCount: currentWords,
      footnoteCount: chFootnotes,
      tableCount: chTables,
      equationCount: chEquations,
      figureCount: chFigures,
      crossRefCount: blocks.reduce((acc, b) => acc + countBlockXrefs(b), 0),
      hasNestedTable: chHasNested,
      hasDeepBullets: chHasBullets,
      hasUnicodeEdgeCases: chHasUnicode,
      plateIds: chPlateIds,
      blocks,
    });
  }

  // Appendix A (full mode)
  if (!isSmall) {
    sections.push({
      id: 'app-a',
      kind: 'appendix',
      numberLabel: pack.appendixALabel,
      title: pack.appendixATitle,
      runningHeader: `${pack.appendixALabel}: ${pack.appendixATitle}`,
      dateline: pack.metadata.edition,
      location: '12 Stations',
      wordCount: appABlocks.reduce((acc, b) => acc + countBlockWords(b), 0),
      footnoteCount: appAFn ? 1 : 0,
      tableCount: 1,
      equationCount: 0,
      figureCount: 0,
      crossRefCount: appABlocks.reduce((acc, b) => acc + countBlockXrefs(b), 0),
      hasNestedTable: config.includeNestedTables,
      hasDeepBullets: false,
      hasUnicodeEdgeCases: false,
      plateIds: [],
      blocks: appABlocks,
    });
  }

  // Appendix B
  sections.push({
    id: 'app-b',
    kind: 'appendix',
    numberLabel: pack.appendixBLabel,
    title: pack.appendixBTitle,
    runningHeader: `${pack.appendixBLabel}: ${pack.appendixBTitle}`,
    dateline: pack.metadata.edition,
    location: 'Northbridge Press Lab',
    wordCount: appBBlocks.reduce((acc, b) => acc + countBlockWords(b), 0),
    footnoteCount: 0,
    tableCount: 0,
    equationCount: 0,
    figureCount: !isSmall && config.includeEmbeddedPlates && plateMap['plate-03'] ? 1 : 0,
    crossRefCount: appBBlocks.reduce((acc, b) => acc + countBlockXrefs(b), 0),
    hasNestedTable: false,
    hasDeepBullets: !isSmall && config.includeDeepBullets,
    hasUnicodeEdgeCases: config.includeUnicodeEdgeCases,
    plateIds: !isSmall && config.includeEmbeddedPlates ? ['plate-03'] : [],
    blocks: appBBlocks,
  });

  // Back Matter: Bibliography & Analytical Index (full mode)
  if (!isSmall && hasScholarly) {
    sections.push({
      id: 'bibliography',
      kind: 'bibliography',
      numberLabel: scholarlyLabels.bibliographyLabel,
      title: scholarlyLabels.bibliographyTitle,
      runningHeader: `${scholarlyLabels.bibliographyLabel}: ${volumeMetadata.title}`,
      dateline: `${BIBLIOGRAPHY_ENTRIES.length} Archival Works Cited · Vol. ${volInfo.roman}`,
      location: volumeMetadata.imprint,
      wordCount: bibBlocks.reduce((acc, b) => acc + countBlockWords(b), 0),
      footnoteCount: 0,
      tableCount: 0,
      equationCount: 0,
      figureCount: 0,
      crossRefCount: 0,
      hasNestedTable: false,
      hasDeepBullets: false,
      hasUnicodeEdgeCases: false,
      plateIds: [],
      blocks: bibBlocks,
    });

    sections.push({
      id: 'index',
      kind: 'index',
      numberLabel: scholarlyLabels.indexLabel,
      title: scholarlyLabels.indexTitle,
      runningHeader: `${scholarlyLabels.indexLabel}: ${volumeMetadata.title}`,
      dateline: `Analytical Back-of-Book Index · Vol. ${volInfo.roman}`,
      location: 'Cross-Format Locators',
      wordCount: indexBlocks.reduce((acc, b) => acc + countBlockWords(b), 0),
      footnoteCount: 0,
      tableCount: 0,
      equationCount: 0,
      figureCount: 0,
      crossRefCount: indexBlocks.reduce((acc, b) => acc + countBlockXrefs(b), 0),
      hasNestedTable: false,
      hasDeepBullets: false,
      hasUnicodeEdgeCases: false,
      plateIds: [],
      blocks: indexBlocks,
    });
  }

  // Build anchorSectionMap and aggregate DocumentStats
  const anchorSectionMap: Record<string, string> = {};
  let totalWords = 0;
  let totalParagraphs = 0;
  let totalTables = 0;
  let nestedTableCount = 0;
  let totalListItems = 0;
  let totalEquations = 0;
  let totalFigures = 0;
  let totalCrossRefs = 0;
  let totalBibliographyEntries = 0;
  let totalIndexEntries = 0;
  let unicodeSpecimenCount = 0;
  let fieldReportCount = 0;
  let letterCount = 0;
  const usedPlateSet = new Set<string>();

  const countListItemsRecursive = (items: ListItem[]): number =>
    items.reduce(
      (acc, it) => acc + 1 + (it.children ? countListItemsRecursive(it.children) : 0),
      0
    );

  const countNestedTablesInTable = (t: TableData): number => {
    let n = 0;
    for (const r of t.rows) {
      for (const c of r.cells) {
        if (c.nestedTable) n += 1 + countNestedTablesInTable(c.nestedTable);
      }
    }
    return n;
  };

  for (const sec of sections) {
    anchorSectionMap[sec.id] = sec.id;
    totalWords += sec.wordCount;
    totalCrossRefs += sec.crossRefCount;
    for (const b of sec.blocks) {
      anchorSectionMap[b.id] = sec.id;
      if (b.type === 'paragraph' || b.type === 'dropcap-paragraph' || b.type === 'blockquote') {
        totalParagraphs++;
      } else if (b.type === 'table') {
        totalTables++;
        nestedTableCount += countNestedTablesInTable(b.table);
        if (b.table.anchorId) anchorSectionMap[b.table.anchorId] = sec.id;
      } else if (b.type === 'list') {
        totalListItems += countListItemsRecursive(b.items);
      } else if (b.type === 'plate') {
        usedPlateSet.add(b.plateId);
        totalFigures++;
        if (b.anchorId) anchorSectionMap[b.anchorId] = sec.id;
      } else if (b.type === 'equation') {
        totalEquations++;
        anchorSectionMap[b.anchorId] = sec.id;
      } else if (b.type === 'bibliography-entry') {
        totalBibliographyEntries++;
        anchorSectionMap[b.anchorId] = sec.id;
      } else if (b.type === 'index-group') {
        totalIndexEntries += b.entries.length;
      } else if (b.type === 'unicode-specimen') {
        unicodeSpecimenCount++;
      } else if (b.type === 'field-report') {
        fieldReportCount++;
      } else if (b.type === 'letter') {
        letterCount++;
      }
    }
  }

  // One space between words in every format and in the manifest's truth (src/engine/spacing.ts).
  collapseManuscriptSpaces(sections, footnotes);

  for (const fn of footnotes) {
    anchorSectionMap[fn.id] = fn.chapterId;
    totalCrossRefs += countRunsXrefs(fn.runs);
  }

  const footnoteWords = footnotes.reduce((acc, fn) => acc + countRunsWords(fn.runs), 0);
  totalWords += footnoteWords;

  const totalPlateBytes = Array.from(usedPlateSet).reduce(
    (acc, pid) => acc + (plateMap[pid]?.pngBytes.byteLength || 0),
    0
  );

  const stats: DocumentStats = {
    totalWords,
    totalChapters: resolvedChapters.length,
    totalSections: sections.length,
    totalParagraphs,
    totalFootnotes: footnotes.length,
    totalTables,
    nestedTableCount,
    totalListItems,
    maxBulletDepth: config.includeDeepBullets ? 4 : 0,
    totalPlates: usedPlateSet.size,
    totalFigures,
    totalPlateBytes,
    totalEquations,
    totalCrossRefs,
    totalBibliographyEntries,
    totalIndexEntries,
    unicodeSpecimenCount,
    fieldReportCount,
    letterCount,
  };

  const finalPlates = isSmall ? plates.filter((p) => usedPlateSet.has(p.id)) : plates;

  return {
    metadata: volumeMetadata,
    config: { ...config, size, seed },
    sections,
    footnotes,
    footnoteMap,
    plates: finalPlates,
    plateMap,
    anchorSectionMap,
    normalizationSpecimens: config.includeUnicodeEdgeCases ? scriptSpec.normalizationSpecimens : [],
    stats,
  };
}
