import type {
  ChapterSection,
  ContentBlock,
  FootnoteEntry,
  GeometricPlate,
  InlineRun,
  ListItem,
  ManuscriptDocument,
  ManuscriptLanguage,
  TableData,
} from '../../types/manuscript';

export const LEGACY_FONT_FAMILIES = ['shreelipi'] as const;
export type LegacyFontFamily = (typeof LEGACY_FONT_FAMILIES)[number];

export const LEGACY_FONT_VERSIONS = ['7', '4-6'] as const;
export type LegacyFontVersion = (typeof LEGACY_FONT_VERSIONS)[number];

/**
 * Devanagari-script languages supported by Valhalla that can be rendered through
 * legacy Devanagari 8-bit font tables (e.g. Shree-Lipi, and future Kruti Dev tables).
 */
export const DEVANAGARI_LANGUAGES: readonly ManuscriptLanguage[] = [
  'mr',
  'hi',
  'sa',
  'ne',
  'kok',
  'mai',
  'doi',
  'brx',
] as const;

const DEVANAGARI_LANG_SET = new Set<string>(DEVANAGARI_LANGUAGES);

export interface LegacyFontEncodingOptions {
  /** Legacy font family (extensible for 'kruti-dev', etc.). Defaults to 'shreelipi'. */
  fontFamily?: LegacyFontFamily;
  /** Encoding table version within the family ('7' or '4-6'). Separate tables — never conflated. */
  version?: LegacyFontVersion;
  /** Target language for legacy Devanagari orthography (e.g. 'mr', 'hi'). */
  language?: ManuscriptLanguage;
  /** Concrete font face name declared in DOCX/RTF/ODT/HTML/EPUB (e.g. 'SHREE-DEV7-0714'). */
  fontName?: string;
}

export interface LegacyFontCatalogEntry {
  tableId: string;
  fontFamily: LegacyFontFamily;
  familyLabel: string;
  version: LegacyFontVersion;
  versionLabel: string;
  defaultFontName: string;
  sisterFonts: readonly string[];
  supportedLanguages: readonly ManuscriptLanguage[];
  verificationStatus: 'unverified';
  verificationNote: string;
}

export interface ResolvedLegacyFontEncoding {
  fontFamily: LegacyFontFamily;
  version: LegacyFontVersion;
  language: ManuscriptLanguage;
  fontName: string;
  tableId: string;
  sisterFonts: string[];
  verificationStatus: 'unverified';
  verificationNote: string;
}

export interface ManifestLegacyFontEncoding extends ResolvedLegacyFontEncoding {
  encodedDevanagariCodePoints: number;
  samplePairs: Array<{ unicode: string; encoded: string }>;
}

interface LegacyDevanagariTable {
  readonly id: string;
  readonly fontFamily: LegacyFontFamily;
  readonly familyLabel: string;
  readonly version: LegacyFontVersion;
  readonly versionLabel: string;
  readonly defaultFontName: string;
  readonly sisterFonts: readonly string[];
  readonly verificationStatus: 'unverified';
  readonly verificationNote: string;
  readonly independentVowels: Readonly<Record<string, string>>;
  readonly consonants: Readonly<Record<string, string>>;
  readonly halfConsonants: Readonly<Record<string, string>>;
  readonly conjuncts: Readonly<Record<string, string>>;
  readonly matras: Readonly<Record<string, string>>;
  readonly preBaseShortI: string;
  readonly preBaseShortIWide: string;
  readonly reph: string;
  readonly eyelashRa: string;
  readonly rakar: string;
  readonly rakarBottom: string;
  readonly halant: string;
  readonly nukta: string;
  readonly modifiers: Readonly<Record<string, string>>;
  readonly digits: Readonly<Record<string, string>>;
  readonly punctuation: Readonly<Record<string, string>>;
}

/**
 * Shree-Lipi 7 Devanagari table (SHREE-DEV7-0714 / sister font SHREE-DEV7-0708).
 *
 * STATUS: UNVERIFIED.
 * Secondary converter references (Pramukh Font Converter, FontConverter, Shree-Lipi 7 docs)
 * group SHREE-DEV7-0714 and SHREE-DEV7-0708 under the same SHREE-DEV7 8-bit encoding
 * (differing only in visual typeface weight/proportion), NOT Shree-Lipi 4–6 (SHREE-DEV-0708).
 * Exact byte/glyph-slot parity for consonants, half-forms, matras, and Marathi conjuncts
 * has NOT yet been verified against a real SHREE-DEV7-0714 binary/PDF specimen.
 */
const SHREELIPI_7_DEVANAGARI_TABLE: LegacyDevanagariTable = {
  id: 'shreelipi-7-devanagari',
  fontFamily: 'shreelipi',
  familyLabel: 'Shree-Lipi',
  version: '7',
  versionLabel: 'Shree-Lipi 7 (SHREE-DEV7-*)',
  defaultFontName: 'SHREE-DEV7-0714',
  sisterFonts: ['SHREE-DEV7-0714', 'SHREE-DEV7-0708', 'SHREE-DEV7-0709', 'SHREE-DEV7-0712'],
  verificationStatus: 'unverified',
  verificationNote:
    'UNVERIFIED synthetic encoder for Shree-Lipi 7 Devanagari (SHREE-DEV7-0714 / sister font SHREE-DEV7-0708). Secondary converter docs group SHREE-DEV7-0714 and SHREE-DEV7-0708 under the same SHREE-DEV7 8-bit layout (different visual weights/styles), but exact glyph-slot parity remains UNVERIFIED until calibrated against a real SHREE-DEV7-0714 specimen.',
  independentVowels: {
    'अ': 'A',
    'आ': 'Am',
    'इ': 'B',
    'ई': 'B©',
    'उ': 'C',
    'ऊ': 'D',
    'ऋ': 'G',
    'ऌ': 'b¥',
    'ऍ': 'A°',
    'ऎ': 'Eo',
    'ए': 'E',
    'ऐ': 'Eo',
    'ऑ': 'Am°',
    'ऒ': 'Amo',
    'ओ': 'Amo',
    'औ': 'Am¡',
    'ॲ': 'A°',
    'ऄ': 'A',
    'ॠ': 'G¥',
    'ॡ': 'b¥¥',
  },
  consonants: {
    'क': 'H$',
    'ख': 'I',
    'ग': 'J',
    'घ': 'K',
    'ङ': 'L>',
    'च': 'M',
    'छ': 'N>',
    'ज': 'O',
    'झ': 'P',
    'ञ': 'Q>',
    'ट': 'Q',
    'ठ': 'R',
    'ड': 'S',
    'ढ': 'T',
    'ण': 'U',
    'त': 'V',
    'थ': 'W',
    'द': 'X',
    'ध': 'Y',
    'न': 'Z',
    'ऩ': 'Z.',
    'प': 'n',
    'फ': '’$',
    'ब': '~',
    'भ': '^',
    'म': '_',
    'य': '`',
    'र': 'a',
    'ऱ': 'a.',
    'ल': 'b',
    'ळ': 'i',
    'ऴ': 'i.',
    'व': 'd',
    'श': 'e',
    'ष': 'f',
    'स': 'g',
    'ह': 'h',
    // Precomposed nukta consonants
    'क़': 'H$.',
    'ख़': 'I.',
    'ग़': 'J.',
    'ज़': 'O.',
    'ड़': 'S>',
    'ढ़': 'T>',
    'फ़': '’$.',
    'य़': '`.',
  },
  halfConsonants: {
    'क': 'Š',
    'ख': '»',
    'ग': '½',
    'घ': '¿',
    'च': 'À',
    'ज': 'Á',
    'झ': 'Â',
    'ञ': 'Ã',
    'ण': 'Ê',
    'त': 'Ë',
    'थ': 'Ï',
    'ध': 'Ü',
    'न': 'Ý',
    'प': 'ß',
    'फ': 'â',
    'ब': 'ã',
    'भ': 'ä',
    'म': 'å',
    'य': 'æ',
    'ल': 'ë',
    'ळ': 'i²',
    'व': 'ì',
    'श': 'í',
    'ष': 'î',
    'स': 'ñ',
    'ह': '•',
  },
  conjuncts: {
    'क्ष': 'j',
    'ज्ञ': 'k',
    'त्र': 'Ì',
    'श्र': 'l',
    'द्य': 'Ú',
    'द्व': 'Û',
    'क्त': '³V',
    'क्र': 'H«$',
    'प्र': 'à',
    'द्र': 'Ð',
    'ग्र': 'J«',
    'ब्र': '~«',
    'भ्र': '^«',
    'म्र': '_«',
    'व्र': 'd«',
    'स्र': 'g«',
    'ट्र': 'Q´',
    'ड्र': 'S´',
    'ष्ट': 'îQ',
    'ष्ठ': 'îR',
    'स्त': 'ñV',
    'श्व': 'íd',
    'ह्म': '÷',
    'द्ध': 'Õ',
    'त्त': 'Î',
    'न्न': 'Þ',
    'क्क': 'ŠH$',
    'ल्ल': 'ëb',
    'रु': 'é',
    'रू': 'ê',
    'हृ': 'ö',
    'ट्ठ': 'Q²R',
    'ट्ट': 'Q²Q',
    'ड्ड': 'S²S',
    'ढ्ढ': 'T²T',
  },
  matras: {
    'ा': 'm',
    'ी': 'r',
    'ु': 'w',
    'ू': 'y',
    'ृ': '¥',
    'ॄ': '¥¥',
    'ॅ': '°',
    'ॆ': 'o',
    'े': 'o',
    'ै': '¡',
    'ॉ': 'm°',
    'ॊ': 'mo',
    'ो': 'mo',
    'ौ': 'm¡',
    'ॎ': 'o',
    'ॏ': 'm¡',
    'ॢ': '¥',
    'ॣ': '¥¥',
  },
  preBaseShortI: '{',
  preBaseShortIWide: '|',
  reph: '©',
  eyelashRa: 'è',
  rakar: '«',
  rakarBottom: '´',
  halant: '²',
  nukta: '.',
  modifiers: {
    'ं': '§',
    'ँ': '±',
    'ः': '…',
    'ऀ': '§',
    'ऽ': '˜',
    'ॐ': '›',
    '॑': '´',
    '॒': '_',
    '॓': '`',
    '॔': '´',
    'ॕ': '°',
    'ॖ': 'w',
    'ॗ': 'y',
  },
  digits: {
    '०': '0',
    '१': '1',
    '२': '2',
    '३': '3',
    '४': '4',
    '५': '5',
    '६': '6',
    '७': '7',
    '८': '8',
    '९': '9',
  },
  punctuation: {
    '।': '&',
    '॥': '&&',
    '॰': '°',
    'ॱ': '•',
  },
};

/**
 * Shree-Lipi 4–6 Devanagari table (SHREE-DEV-0708).
 *
 * STATUS: UNVERIFIED.
 * Maintained as a completely independent table separate from Shree-Lipi 7 (SHREE-DEV7-*).
 * Never shares or falls back to SHREELIPI_7_DEVANAGARI_TABLE so differences between
 * Shree-Lipi 4–6 and Shree-Lipi 7 are preserved cleanly and can be calibrated separately.
 */
const SHREELIPI_4_6_DEVANAGARI_TABLE: LegacyDevanagariTable = {
  id: 'shreelipi-4-6-devanagari',
  fontFamily: 'shreelipi',
  familyLabel: 'Shree-Lipi',
  version: '4-6',
  versionLabel: 'Shree-Lipi 4–6 (SHREE-DEV-0708)',
  defaultFontName: 'SHREE-DEV-0708',
  sisterFonts: ['SHREE-DEV-0708', 'SHREE-DEV-0714'],
  verificationStatus: 'unverified',
  verificationNote:
    'UNVERIFIED synthetic encoder for Shree-Lipi 4–6 Devanagari (SHREE-DEV-0708). Maintained as its own independent encoding table separate from Shree-Lipi 7 (SHREE-DEV7-*); exact glyph-slot parity remains UNVERIFIED until calibrated against a real Shree-Lipi 4–6 export.',
  independentVowels: {
    'अ': 'A',
    'आ': 'Am',
    'इ': 'B',
    'ई': 'B©',
    'उ': 'C',
    'ऊ': 'D',
    'ऋ': 'F',
    'ऌ': 'b„',
    'ऍ': 'A¡',
    'ऎ': 'Eo',
    'ए': 'E',
    'ऐ': 'Eo',
    'ऑ': 'Am°',
    'ऒ': 'Amo',
    'ओ': 'Amo',
    'औ': 'Am¡',
    'ॲ': 'A°',
    'ऄ': 'A',
    'ॠ': 'F„',
    'ॡ': 'b„„',
  },
  consonants: {
    'क': 'H',
    'ख': 'I',
    'ग': 'J',
    'घ': 'K',
    'ङ': 'L',
    'च': 'M',
    'छ': 'N',
    'ज': 'O',
    'झ': 'P',
    'ञ': 'Q',
    'ट': 'R',
    'ठ': 'S',
    'ड': 'T',
    'ढ': 'U',
    'ण': 'V',
    'त': 'W',
    'थ': 'X',
    'द': 'Y',
    'ध': 'Z',
    'न': 'a',
    'ऩ': 'a.',
    'प': 'n',
    'फ': '’',
    'ब': '~',
    'भ': '^',
    'म': '_',
    'य': '¶',
    'र': 'b',
    'ऱ': 'b.',
    'ल': 'c',
    'ळ': 'i',
    'ऴ': 'i.',
    'व': 'd',
    'श': 'e',
    'ष': 'f',
    'स': 'g',
    'ह': 'h',
    // Precomposed nukta consonants
    'क़': 'H.',
    'ख़': 'I.',
    'ग़': 'J.',
    'ज़': 'O.',
    'ड़': 'T.',
    'ढ़': 'U.',
    'फ़': '’.',
    'य़': '¶.',
  },
  halfConsonants: {
    'क': 'Š',
    'ख': '»',
    'ग': '½',
    'घ': '¿',
    'च': 'À',
    'ज': 'Á',
    'झ': 'Â',
    'ञ': 'Ã',
    'ण': 'Ê',
    'त': 'Ë',
    'थ': 'Ï',
    'ध': 'Ü',
    'न': 'Ý',
    'प': 'ß',
    'फ': 'â',
    'ब': 'ã',
    'भ': 'ä',
    'म': 'å',
    'य': 'æ',
    'ल': 'ë',
    'ळ': 'i‚',
    'व': 'ì',
    'श': 'í',
    'ष': 'î',
    'स': 'ñ',
    'ह': '•',
  },
  conjuncts: {
    'क्ष': 'j',
    'ज्ञ': 'k',
    'त्र': 'Ì',
    'श्र': 'l',
    'द्य': 'Ú',
    'द्व': 'Û',
    'क्त': '³W',
    'क्र': 'H«',
    'प्र': 'à',
    'द्र': 'Ð',
    'ग्र': 'J«',
    'ब्र': '~«',
    'भ्र': '^«',
    'म्र': '_«',
    'व्र': 'd«',
    'स्र': 'g«',
    'ट्र': 'R´',
    'ड्र': 'T´',
    'ष्ट': 'îR',
    'ष्ठ': 'îS',
    'स्त': 'ñW',
    'श्व': 'íd',
    'ह्म': '÷',
    'द्ध': 'Õ',
    'त्त': 'Î',
    'न्न': 'Þ',
    'क्क': 'ŠH',
    'ल्ल': 'ëc',
    'रु': 'é',
    'रू': 'ê',
    'हृ': 'ö',
    'ट्ठ': 'R‚S',
    'ट्ट': 'R‚R',
    'ड्ड': 'T‚T',
    'ढ्ढ': 'U‚U',
  },
  matras: {
    'ा': 'm',
    'ी': 'r',
    'ु': 'w',
    'ू': 'y',
    'ृ': '„',
    'ॄ': '„„',
    'ॅ': '°',
    'ॆ': 'o',
    'े': 'o',
    'ै': '¡',
    'ॉ': 'm°',
    'ॊ': 'mo',
    'ो': 'mo',
    'ौ': 'm¡',
    'ॎ': 'o',
    'ॏ': 'm¡',
    'ॢ': '„',
    'ॣ': '„„',
  },
  preBaseShortI: '{',
  preBaseShortIWide: '{',
  reph: '®',
  eyelashRa: 'è',
  rakar: '«',
  rakarBottom: '´',
  halant: '‚',
  nukta: '.',
  modifiers: {
    'ं': '§',
    'ँ': '±',
    'ः': '…',
    'ऀ': '§',
    'ऽ': '˜',
    'ॐ': '›',
    '॑': '´',
    '॒': '_',
    '॓': '`',
    '॔': '´',
    'ॕ': '°',
    'ॖ': 'w',
    'ॗ': 'y',
  },
  digits: {
    '०': '0',
    '१': '1',
    '२': '2',
    '३': '3',
    '४': '4',
    '५': '5',
    '६': '6',
    '७': '7',
    '८': '8',
    '९': '9',
  },
  punctuation: {
    '।': '&',
    '॥': '&&',
    '॰': '°',
    'ॱ': '•',
  },
};

const TABLE_REGISTRY: Readonly<Record<string, LegacyDevanagariTable>> = {
  'shreelipi:7': SHREELIPI_7_DEVANAGARI_TABLE,
  'shreelipi:4-6': SHREELIPI_4_6_DEVANAGARI_TABLE,
};

export const LEGACY_FONT_CATALOG: readonly LegacyFontCatalogEntry[] = Object.values(
  TABLE_REGISTRY
).map((tbl) => ({
  tableId: tbl.id,
  fontFamily: tbl.fontFamily,
  familyLabel: tbl.familyLabel,
  version: tbl.version,
  versionLabel: tbl.versionLabel,
  defaultFontName: tbl.defaultFontName,
  sisterFonts: tbl.sisterFonts,
  supportedLanguages: DEVANAGARI_LANGUAGES,
  verificationStatus: tbl.verificationStatus,
  verificationNote: tbl.verificationNote,
}));

export function getLegacyFontTable(
  fontFamily: LegacyFontFamily,
  version: LegacyFontVersion
): LegacyDevanagariTable {
  const key = `${fontFamily}:${version}`;
  const table = TABLE_REGISTRY[key];
  if (!table) {
    throw new Error(
      `Unsupported legacy font table "${key}". Available: ${Object.keys(TABLE_REGISTRY).join(', ')}.`
    );
  }
  return table;
}

export function resolveLegacyFontEncoding(
  options?: LegacyFontEncodingOptions,
  docLanguage?: ManuscriptLanguage
): ResolvedLegacyFontEncoding {
  const fontFamily: LegacyFontFamily = options?.fontFamily ?? 'shreelipi';
  const version: LegacyFontVersion = options?.version ?? '7';
  const table = getLegacyFontTable(fontFamily, version);

  const requestedLang = options?.language;
  const language: ManuscriptLanguage = requestedLang
    ? requestedLang
    : docLanguage && DEVANAGARI_LANG_SET.has(docLanguage)
      ? docLanguage
      : 'mr';

  const rawFontName = options?.fontName?.trim();
  const fontName = rawFontName && rawFontName.length > 0 ? rawFontName : table.defaultFontName;

  return {
    fontFamily,
    version,
    language,
    fontName,
    tableId: table.id,
    sisterFonts: [...table.sisterFonts],
    verificationStatus: table.verificationStatus,
    verificationNote: table.verificationNote,
  };
}

const HALANT = '\u094D';
const NUKTA = '\u093C';
const SHORT_I = '\u093F';
const ZWJ = '\u200D';
const ZWNJ = '\u200C';
const BOTTOM_RAKAR_CONSONANTS = new Set(['ट', 'ठ', 'ड', 'ढ', 'छ']);

function isDevanagariConsonant(ch: string): boolean {
  if (!ch) return false;
  const cp = ch.codePointAt(0)!;
  return (cp >= 0x0915 && cp <= 0x0939) || (cp >= 0x0958 && cp <= 0x095f);
}

function isDevanagariMatra(ch: string): boolean {
  if (!ch) return false;
  const cp = ch.codePointAt(0)!;
  return (cp >= 0x093e && cp <= 0x094c) || (cp >= 0x094e && cp <= 0x094f) || (cp >= 0x0962 && cp <= 0x0963);
}

function isDevanagariModifier(ch: string): boolean {
  if (!ch) return false;
  const cp = ch.codePointAt(0)!;
  return (cp >= 0x0900 && cp <= 0x0903) || (cp >= 0x0951 && cp <= 0x0957);
}

function isDevanagariChar(ch: string): boolean {
  if (!ch) return false;
  const cp = ch.codePointAt(0)!;
  return cp >= 0x0900 && cp <= 0x097f;
}

/**
 * Encodes a contiguous Devanagari run into visual-order legacy font codepoints using
 * the specified standalone table (Shree-Lipi 7 or Shree-Lipi 4–6).
 *
 * Performs genuine Devanagari visual-order shaping:
 *  - Pre-base short-i matra (`ि`) placed BEFORE the entire consonant cluster
 *  - Reph (`र्` before consonant cluster) placed AFTER base consonant and right-side matras
 *  - Marathi eyelash-ra (`ऱ्` or `र + ् + ZWJ`) emitted in pre-consonant eyelash slot
 *  - Common conjunct ligatures (`क्ष`, `ज्ञ`, `त्र`, `श्र`, `प्र`, `क्र`, `द्य`, `द्व`, `रु`, `रू`, etc.)
 *  - Rakar (`C + ् + र`) in diagonal or bottom-caret rakar slot
 */
function encodeDevanagariSpan(span: string, table: LegacyDevanagariTable): string {
  const chars = Array.from(span.normalize('NFC'));
  let i = 0;
  let out = '';

  while (i < chars.length) {
    const ch = chars[i];

    // Skip stray joiners outside consonant clusters
    if (ch === ZWJ || ch === ZWNJ) {
      i += 1;
      continue;
    }

    // Digits
    if (table.digits[ch] !== undefined) {
      out += table.digits[ch];
      i += 1;
      continue;
    }

    // Punctuation
    if (table.punctuation[ch] !== undefined) {
      out += table.punctuation[ch];
      i += 1;
      continue;
    }

    // Independent vowels
    if (table.independentVowels[ch] !== undefined) {
      let vowelOut = table.independentVowels[ch];
      i += 1;
      while (i < chars.length && isDevanagariModifier(chars[i])) {
        vowelOut += table.modifiers[chars[i]] ?? '';
        i += 1;
      }
      out += vowelOut;
      continue;
    }

    // Consonant cluster (akshara)
    if (isDevanagariConsonant(ch)) {
      let hasReph = false;
      let hasEyelashRa = false;

      // Detect Marathi eyelash-ra: ऱ + ् + C  OR  र + ् + ZWJ + C
      if (
        ch === 'ऱ' &&
        chars[i + 1] === HALANT &&
        i + 2 < chars.length &&
        isDevanagariConsonant(chars[i + 2])
      ) {
        hasEyelashRa = true;
        i += 2;
      } else if (
        ch === 'र' &&
        chars[i + 1] === HALANT &&
        chars[i + 2] === ZWJ &&
        i + 3 < chars.length &&
        isDevanagariConsonant(chars[i + 3])
      ) {
        hasEyelashRa = true;
        i += 3;
      } else if (
        ch === 'र' &&
        chars[i + 1] === HALANT &&
        chars[i + 2] !== ZWJ &&
        chars[i + 2] !== ZWNJ &&
        i + 2 < chars.length &&
        isDevanagariConsonant(chars[i + 2])
      ) {
        // Standard Reph: र् before another consonant
        hasReph = true;
        i += 2;
      }

      // Collect consonant chain: C1 (NUKTA?) (HALANT (ZWJ|ZWNJ)? C2 (NUKTA?))* (trailing HALANT?)
      const chain: Array<{ base: string; nukta: boolean }> = [];
      let trailingHalant = false;

      while (i < chars.length && isDevanagariConsonant(chars[i])) {
        const base = chars[i];
        i += 1;
        let hasNukta = false;
        if (chars[i] === NUKTA) {
          hasNukta = true;
          i += 1;
        }
        chain.push({ base, nukta: hasNukta });

        if (chars[i] === HALANT) {
          const afterHalant = chars[i + 1];
          if (afterHalant === ZWJ || afterHalant === ZWNJ) {
            if (i + 2 < chars.length && isDevanagariConsonant(chars[i + 2])) {
              i += 2;
              continue;
            }
            trailingHalant = true;
            i += 2;
            break;
          }
          if (i + 1 < chars.length && isDevanagariConsonant(chars[i + 1])) {
            i += 1;
            continue;
          }
          trailingHalant = true;
          i += 1;
          break;
        }
        break;
      }

      // Collect dependent vowel sign(s) and modifiers following the cluster
      let shortI = false;
      let matraOut = '';
      let consumedSpecialRuu = false;

      // Check special conjuncts with matra: रु / रू / हृ
      if (
        !trailingHalant &&
        chain.length === 1 &&
        !chain[0].nukta &&
        i < chars.length &&
        (chars[i] === 'ु' || chars[i] === 'ू' || chars[i] === 'ृ')
      ) {
        const key = `${chain[0].base}${chars[i]}`;
        if (table.conjuncts[key] !== undefined) {
          consumedSpecialRuu = true;
          matraOut = table.conjuncts[key];
          i += 1;
        }
      }

      if (!consumedSpecialRuu) {
        while (i < chars.length && isDevanagariMatra(chars[i])) {
          const m = chars[i];
          if (m === SHORT_I) {
            shortI = true;
          } else {
            matraOut += table.matras[m] ?? '';
          }
          i += 1;
        }
      }

      let modOut = '';
      while (i < chars.length && isDevanagariModifier(chars[i])) {
        modOut += table.modifiers[chars[i]] ?? '';
        i += 1;
      }

      // Render the consonant chain using conjuncts / half-forms / rakar
      let clusterOut = '';
      if (consumedSpecialRuu) {
        clusterOut = matraOut;
        matraOut = '';
      } else {
        let cIdx = 0;
        while (cIdx < chain.length) {
          const cur = chain[cIdx];
          const isLast = cIdx === chain.length - 1;

          // Try 2-consonant conjunct ligature when neither has nukta
          if (!isLast && !cur.nukta && !chain[cIdx + 1].nukta) {
            const pairKey = `${cur.base}${HALANT}${chain[cIdx + 1].base}`;
            const pairIsFinal = cIdx + 1 === chain.length - 1;
            if (table.conjuncts[pairKey] !== undefined && (pairIsFinal || trailingHalant === false)) {
              // If followed by more consonants in a 3+ cluster, emit ligature + halant if not final
              clusterOut += table.conjuncts[pairKey];
              if (!pairIsFinal) {
                clusterOut += table.halant;
              }
              cIdx += 2;
              continue;
            }

            // Rakar: C + ् + र
            if (chain[cIdx + 1].base === 'र' && pairIsFinal) {
              const baseGlyph = table.consonants[cur.base] ?? cur.base;
              const rakarGlyph = BOTTOM_RAKAR_CONSONANTS.has(cur.base)
                ? table.rakarBottom
                : table.rakar;
              clusterOut += baseGlyph + rakarGlyph;
              cIdx += 2;
              continue;
            }
          }

          if (!isLast) {
            const half = table.halfConsonants[cur.base];
            if (half !== undefined) {
              clusterOut += half + (cur.nukta ? table.nukta : '');
            } else {
              const full = table.consonants[cur.base] ?? cur.base;
              clusterOut += full + (cur.nukta ? table.nukta : '') + table.halant;
            }
          } else {
            const full = table.consonants[cur.base] ?? cur.base;
            clusterOut += full + (cur.nukta ? table.nukta : '');
          }
          cIdx += 1;
        }

        if (trailingHalant) {
          clusterOut += table.halant;
        }
      }

      // Assemble in visual order:
      // [short-i (before entire cluster)] + [eyelash-ra] + [consonant cluster] + [right/below/above matras] + [reph] + [modifiers]
      const shortIPrefix = shortI
        ? chain.length > 1 || hasEyelashRa
          ? table.preBaseShortIWide
          : table.preBaseShortI
        : '';
      const eyelashPrefix = hasEyelashRa ? table.eyelashRa : '';
      const rephSuffix = hasReph ? table.reph : '';

      out += shortIPrefix + eyelashPrefix + clusterOut + matraOut + rephSuffix + modOut;
      continue;
    }

    // Standalone modifiers, matras, halant, nukta, avagraha, om, etc.
    if (table.modifiers[ch] !== undefined) {
      out += table.modifiers[ch];
      i += 1;
      continue;
    }
    if (table.matras[ch] !== undefined) {
      out += ch === SHORT_I ? table.preBaseShortI : table.matras[ch];
      i += 1;
      continue;
    }
    if (ch === HALANT) {
      out += table.halant;
      i += 1;
      continue;
    }
    if (ch === NUKTA) {
      out += table.nukta;
      i += 1;
      continue;
    }

    // Fallback for any rare Devanagari codepoint (0x0900–0x097F) so zero Unicode Devanagari leaks through
    if (isDevanagariChar(ch)) {
      const hex = ch.codePointAt(0)!.toString(16).slice(-2);
      out += `~${hex}`;
      i += 1;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}

const DEVANAGARI_SPAN_RE = /[\u0900-\u097F][\u0900-\u097F\u200C\u200D]*/g;

export interface LegacyEncodeResult {
  text: string;
  encodedDevanagariCodePoints: number;
}

/**
 * Encodes all Devanagari spans in `input` using the specified legacy font encoding
 * (e.g. Shree-Lipi 7 or Shree-Lipi 4–6), leaving non-Devanagari text untouched.
 */
export function encodeTextForLegacyFont(
  input: string,
  resolved: ResolvedLegacyFontEncoding
): LegacyEncodeResult {
  if (!input || !/[\u0900-\u097F]/.test(input)) {
    return { text: input, encodedDevanagariCodePoints: 0 };
  }
  const table = getLegacyFontTable(resolved.fontFamily, resolved.version);
  let encodedCount = 0;

  const text = input.replace(DEVANAGARI_SPAN_RE, (span) => {
    for (const ch of span) {
      if (isDevanagariChar(ch)) encodedCount += 1;
    }
    return encodeDevanagariSpan(span, table);
  });

  return { text, encodedDevanagariCodePoints: encodedCount };
}

export interface LegacyDocumentTransformResult {
  document: ManuscriptDocument;
  encodedDevanagariCodePoints: number;
  samplePairs: Array<{ unicode: string; encoded: string }>;
}

/**
 * Deterministically transforms a ManuscriptDocument so every Devanagari span across
 * titles, headings, body prose, footnotes, tables, lists, letters, captions, and
 * apparatus is encoded in the selected legacy font table, while returning a fresh
 * document object (never mutating the Unicode ground-truth ManuscriptDocument).
 */
export function transformDocumentForLegacyFont(
  doc: ManuscriptDocument,
  resolved: ResolvedLegacyFontEncoding
): LegacyDocumentTransformResult {
  let totalEncodedCodePoints = 0;
  const sampleMap = new Map<string, string>();
  const MAX_SAMPLES = 8;

  const enc = (str: string): string => {
    if (!str || !/[\u0900-\u097F]/.test(str)) return str;
    const res = encodeTextForLegacyFont(str, resolved);
    totalEncodedCodePoints += res.encodedDevanagariCodePoints;

    if (sampleMap.size < MAX_SAMPLES) {
      const words = str.normalize('NFC').match(/[\u0900-\u097F\u200C\u200D]{2,}/g);
      if (words) {
        for (const w of words) {
          if (sampleMap.size >= MAX_SAMPLES) break;
          if (!sampleMap.has(w)) {
            sampleMap.set(w, encodeTextForLegacyFont(w, resolved).text);
          }
        }
      }
    }
    return res.text;
  };

  const encRuns = (runs: InlineRun[]): InlineRun[] =>
    runs.map((r) => ({
      ...r,
      text: enc(r.text),
    }));

  const encListItems = (items: ListItem[]): ListItem[] =>
    items.map((item) => ({
      ...item,
      runs: encRuns(item.runs),
      ...(item.children ? { children: encListItems(item.children) } : {}),
    }));

  const encTable = (table: TableData): TableData => ({
    ...table,
    caption: enc(table.caption),
    rows: table.rows.map((row) => ({
      ...row,
      cells: row.cells.map((cell) => ({
        ...cell,
        runs: encRuns(cell.runs),
        ...(cell.nestedTable ? { nestedTable: encTable(cell.nestedTable) } : {}),
      })),
    })),
  });

  const encBlock = (block: ContentBlock): ContentBlock => {
    switch (block.type) {
      case 'dropcap-paragraph':
        return { ...block, leadIn: enc(block.leadIn), runs: encRuns(block.runs) };
      case 'paragraph':
        return { ...block, runs: encRuns(block.runs) };
      case 'subheading':
        return { ...block, text: enc(block.text) };
      case 'field-report':
        return {
          ...block,
          classification: enc(block.classification),
          referenceCode: enc(block.referenceCode),
          timestamp: enc(block.timestamp),
          station: enc(block.station),
          lines: block.lines.map(encRuns),
        };
      case 'letter':
        return {
          ...block,
          dateline: enc(block.dateline),
          salutation: enc(block.salutation),
          paragraphs: block.paragraphs.map(encRuns),
          signoff: enc(block.signoff),
          signature: enc(block.signature),
        };
      case 'blockquote':
        return {
          ...block,
          runs: encRuns(block.runs),
          ...(block.attribution ? { attribution: enc(block.attribution) } : {}),
        };
      case 'list':
        return {
          ...block,
          ...(block.title ? { title: enc(block.title) } : {}),
          items: encListItems(block.items),
        };
      case 'table':
        return { ...block, table: encTable(block.table) };
      case 'plate':
        return {
          ...block,
          figureNumber: enc(block.figureNumber),
          caption: enc(block.caption),
        };
      case 'equation':
        return {
          ...block,
          title: enc(block.title),
          ...(block.notes ? { notes: enc(block.notes) } : {}),
        };
      case 'bibliography-entry':
        return {
          ...block,
          citeKey: enc(block.citeKey),
          authors: enc(block.authors),
          title: enc(block.title),
          publication: enc(block.publication),
        };
      case 'index-group':
        return {
          ...block,
          letter: enc(block.letter),
          entries: block.entries.map((entry) => ({
            ...entry,
            term: enc(entry.term),
            ...(entry.seeAlso ? { seeAlso: enc(entry.seeAlso) } : {}),
            ...(entry.subentries
              ? {
                  subentries: entry.subentries.map((sub) => ({
                    ...sub,
                    term: enc(sub.term),
                  })),
                }
              : {}),
          })),
        };
      case 'ornament':
        return block;
      case 'unicode-specimen':
        return {
          ...block,
          title: enc(block.title),
          runs: encRuns(block.runs),
          notes: enc(block.notes),
        };
    }
  };

  const sections: ChapterSection[] = doc.sections.map((sec) => ({
    ...sec,
    numberLabel: enc(sec.numberLabel),
    title: enc(sec.title),
    runningHeader: enc(sec.runningHeader),
    dateline: enc(sec.dateline),
    location: enc(sec.location),
    blocks: sec.blocks.map(encBlock),
  }));

  const footnotes: FootnoteEntry[] = doc.footnotes.map((fn) => ({
    ...fn,
    runs: encRuns(fn.runs),
  }));

  const footnoteMap: Record<string, FootnoteEntry> = {};
  for (const fn of footnotes) {
    footnoteMap[fn.id] = fn;
  }

  const plates: GeometricPlate[] = doc.plates.map((p) => ({
    ...p,
    title: enc(p.title),
    caption: enc(p.caption),
    alt: enc(p.alt),
  }));

  const plateMap: Record<string, GeometricPlate> = {};
  for (const p of plates) {
    plateMap[p.id] = p;
  }

  const transformed: ManuscriptDocument = {
    ...doc,
    metadata: {
      ...doc.metadata,
      title: enc(doc.metadata.title),
      subtitle: enc(doc.metadata.subtitle),
      series: enc(doc.metadata.series),
      author: enc(doc.metadata.author),
      imprint: enc(doc.metadata.imprint),
      edition: enc(doc.metadata.edition),
    },
    sections,
    footnotes,
    footnoteMap,
    plates,
    plateMap,
  };

  const samplePairs = Array.from(sampleMap.entries()).map(([unicode, encoded]) => ({
    unicode,
    encoded,
  }));

  return {
    document: transformed,
    encodedDevanagariCodePoints: totalEncodedCodePoints,
    samplePairs,
  };
}
