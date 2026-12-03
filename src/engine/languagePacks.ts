import {
  BookMetadata,
  InlineRun,
  ManuscriptLanguage,
  TextDirection,
} from '../types/manuscript';
import { getIndicAndCjkPacks } from './indicAndCjkPacks';
import { getIndianLanguagePacks } from './indianLanguagePacks';
import {
  EUROPEAN_LANGUAGE_OPTIONS,
  getEuropeanLanguagePacks,
} from './europeanLanguagePacks';

export type WordBreakMode = 'space' | 'cjk' | 'thai';

export interface LanguageOption {
  code: ManuscriptLanguage;
  bcp47: string;
  direction: TextDirection;
  nativeLabel: string;
  englishLabel: string;
  scriptTag: string;
  ttsStyleHint: string;
  disableDropCapFloat: boolean;
  wordBreakMode: WordBreakMode;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'en',
    bcp47: 'en-US',
    direction: 'ltr',
    nativeLabel: 'English',
    englishLabel: 'English',
    scriptTag: 'Latin · LTR',
    ttsStyleHint: 'Read in clear, measured literary English with refined audiobook pacing.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'de',
    bcp47: 'de-DE',
    direction: 'ltr',
    nativeLabel: 'Deutsch (Kapitel)',
    englishLabel: 'German',
    scriptTag: 'Umlauts & ß · LTR',
    ttsStyleHint: 'Read in poised, authoritative literary German with measured documentary pacing.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'zh',
    bcp47: 'zh-CN',
    direction: 'ltr',
    nativeLabel: '简体中文 (第一章)',
    englishLabel: 'Chinese Simplified',
    scriptTag: 'Simplified Hanzi · 第…章',
    ttsStyleHint: 'Read in articulate, poised standard Mandarin Chinese with literary audiobook pacing.',
    disableDropCapFloat: true,
    wordBreakMode: 'cjk',
  },
  {
    code: 'zh-tw',
    bcp47: 'zh-TW',
    direction: 'ltr',
    nativeLabel: '繁體中文 (第一章)',
    englishLabel: 'Chinese Traditional',
    scriptTag: 'Traditional Hanzi · 第…章',
    ttsStyleHint: 'Read in articulate, poised Traditional Mandarin Chinese with refined literary pacing.',
    disableDropCapFloat: true,
    wordBreakMode: 'cjk',
  },
  {
    code: 'fr',
    bcp47: 'fr-FR',
    direction: 'ltr',
    nativeLabel: 'Français',
    englishLabel: 'French',
    scriptTag: 'Latin Diacritics · LTR',
    ttsStyleHint: 'Read in eloquent, measured literary French with crisp editorial articulation.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'es',
    bcp47: 'es-ES',
    direction: 'ltr',
    nativeLabel: 'Español',
    englishLabel: 'Spanish',
    scriptTag: 'Latin Accents · LTR',
    ttsStyleHint: 'Read in refined, warm literary Spanish with steady audiobook cadence.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'pt',
    bcp47: 'pt-BR',
    direction: 'ltr',
    nativeLabel: 'Português (Brasil)',
    englishLabel: 'Portuguese (BR)',
    scriptTag: 'Latin Accents · LTR',
    ttsStyleHint: 'Read in warm, articulate Brazilian Portuguese with steady literary audiobook cadence.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'vi',
    bcp47: 'vi-VN',
    direction: 'ltr',
    nativeLabel: 'Tiếng Việt',
    englishLabel: 'Vietnamese',
    scriptTag: 'Stacked Diacritics · LTR',
    ttsStyleHint: 'Read in clear, poised standard Vietnamese with measured literary pacing.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'el',
    bcp47: 'el-GR',
    direction: 'ltr',
    nativeLabel: 'Ελληνικά',
    englishLabel: 'Greek',
    scriptTag: 'Greek · Final ς · LTR',
    ttsStyleHint: 'Read in refined, articulate modern literary Greek with measured documentary cadence.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'hi',
    bcp47: 'hi-IN',
    direction: 'ltr',
    nativeLabel: 'हिन्दी (अध्याय)',
    englishLabel: 'Hindi',
    scriptTag: 'Devanagari · अध्याय',
    ttsStyleHint: 'Read in refined, resonant literary Hindi with measured storytelling cadence.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'mr',
    bcp47: 'mr-IN',
    direction: 'ltr',
    nativeLabel: 'मराठी (प्रकरण)',
    englishLabel: 'Marathi',
    scriptTag: 'Devanagari · प्रकरण',
    ttsStyleHint: 'Read in cultured, expressive literary Marathi with poised documentary cadence.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'bn',
    bcp47: 'bn-BD',
    direction: 'ltr',
    nativeLabel: 'বাংলা (অধ্যায়)',
    englishLabel: 'Bengali',
    scriptTag: 'Indic Conjuncts · ০–৯',
    ttsStyleHint: 'Read in expressive, poised literary Bengali with measured audiobook cadence.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'ja',
    bcp47: 'ja-JP',
    direction: 'ltr',
    nativeLabel: '日本語 (第一章)',
    englishLabel: 'Japanese (CJK)',
    scriptTag: 'CJK Kanji/Kana · 第…章',
    ttsStyleHint: 'Read in poised, natural literary Japanese with clear documentary narration.',
    disableDropCapFloat: true,
    wordBreakMode: 'cjk',
  },
  {
    code: 'ko',
    bcp47: 'ko-KR',
    direction: 'ltr',
    nativeLabel: '한국어 (제1장)',
    englishLabel: 'Korean',
    scriptTag: 'Hangul + Hanja · LTR',
    ttsStyleHint: 'Read in crisp, articulate standard Korean with poised literary audiobook pacing.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'th',
    bcp47: 'th-TH',
    direction: 'ltr',
    nativeLabel: 'ไทย (บทที่ ๑)',
    englishLabel: 'Thai',
    scriptTag: 'No-Space Thai · ๐–๙',
    ttsStyleHint: 'Read in clear, poised standard Thai with steady documentary narration.',
    disableDropCapFloat: true,
    wordBreakMode: 'thai',
  },
  {
    code: 'ar',
    bcp47: 'ar-SA',
    direction: 'rtl',
    nativeLabel: 'العربية',
    englishLabel: 'Arabic',
    scriptTag: 'Full RTL Layout',
    ttsStyleHint: 'Read in eloquent Modern Standard Arabic (Fusha) with calm literary gravitas.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'he',
    bcp47: 'he-IL',
    direction: 'rtl',
    nativeLabel: 'עברית',
    englishLabel: 'Hebrew',
    scriptTag: 'RTL Non-Joining · Niqqud',
    ttsStyleHint: 'Read in clear, authoritative modern literary Hebrew with poised audiobook pacing.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'fa',
    bcp47: 'fa-IR',
    direction: 'rtl',
    nativeLabel: 'فارسی',
    englishLabel: 'Persian',
    scriptTag: 'RTL · Persian Digits ۰–۹',
    ttsStyleHint: 'Read in warm, eloquent standard Persian with measured literary cadence.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'ru',
    bcp47: 'ru-RU',
    direction: 'ltr',
    nativeLabel: 'Русский',
    englishLabel: 'Russian',
    scriptTag: 'Cyrillic Script · LTR',
    ttsStyleHint: 'Read in expressive, composed literary Russian with classical audiobook clarity.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  // Complete Eighth Schedule of India (remaining 19 Scheduled Languages)
  {
    code: 'ta',
    bcp47: 'ta-IN',
    direction: 'ltr',
    nativeLabel: 'தமிழ் (அத்தியாயம்)',
    englishLabel: 'Tamil',
    scriptTag: 'Tamil Script · LTR',
    ttsStyleHint: 'Read in clear, resonant literary Tamil with poised audiobook cadence.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'te',
    bcp47: 'te-IN',
    direction: 'ltr',
    nativeLabel: 'తెలుగు (అధ్యాయం)',
    englishLabel: 'Telugu',
    scriptTag: 'Telugu Script · ౦–౯',
    ttsStyleHint: 'Read in expressive, articulate literary Telugu with steady documentary pacing.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'kn',
    bcp47: 'kn-IN',
    direction: 'ltr',
    nativeLabel: 'ಕನ್ನಡ (ಅಧ್ಯಾಯ)',
    englishLabel: 'Kannada',
    scriptTag: 'Kannada Script · ೦–೯',
    ttsStyleHint: 'Read in cultured, measured literary Kannada with crisp audiobook clarity.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'ml',
    bcp47: 'ml-IN',
    direction: 'ltr',
    nativeLabel: 'മലയാളം (അധ്യായം)',
    englishLabel: 'Malayalam',
    scriptTag: 'Malayalam · Chillu · LTR',
    ttsStyleHint: 'Read in fluid, poised literary Malayalam with measured storytelling cadence.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'gu',
    bcp47: 'gu-IN',
    direction: 'ltr',
    nativeLabel: 'ગુજરાતી (પ્રકરણ)',
    englishLabel: 'Gujarati',
    scriptTag: 'Gujarati Script · ૦–૯',
    ttsStyleHint: 'Read in warm, articulate literary Gujarati with steady documentary narration.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'pa',
    bcp47: 'pa-IN',
    direction: 'ltr',
    nativeLabel: 'ਪੰਜਾਬੀ (ਅਧਿਆਇ)',
    englishLabel: 'Punjabi',
    scriptTag: 'Gurmukhi · ੦–੯',
    ttsStyleHint: 'Read in resonant, clear literary Punjabi with measured audiobook cadence.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'or',
    bcp47: 'or-IN',
    direction: 'ltr',
    nativeLabel: 'ଓଡ଼ିଆ (ଅଧ୍ୟାୟ)',
    englishLabel: 'Odia',
    scriptTag: 'Odia Script · ୦–୯',
    ttsStyleHint: 'Read in graceful, poised literary Odia with clear documentary pacing.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'as',
    bcp47: 'as-IN',
    direction: 'ltr',
    nativeLabel: 'অসমীয়া (অধ্যায়)',
    englishLabel: 'Assamese',
    scriptTag: 'Assamese (ৰ/ৱ) · ০–৯',
    ttsStyleHint: 'Read in expressive, clear literary Assamese with measured audiobook narration.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'ur',
    bcp47: 'ur-IN',
    direction: 'rtl',
    nativeLabel: 'اردو (باب)',
    englishLabel: 'Urdu',
    scriptTag: 'RTL · Nastaliq · ۰–۹',
    ttsStyleHint: 'Read in eloquent, refined literary Urdu with poised classical audiobook gravitas.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'sa',
    bcp47: 'sa-IN',
    direction: 'ltr',
    nativeLabel: 'संस्कृतम् (अध्यायः)',
    englishLabel: 'Sanskrit',
    scriptTag: 'Devanagari · Classical',
    ttsStyleHint: 'Read in dignified, clearly articulated classical Sanskrit with rhythmic precision.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'ks',
    bcp47: 'ks-IN',
    direction: 'rtl',
    nativeLabel: 'کٲشُر (باب)',
    englishLabel: 'Kashmiri',
    scriptTag: 'RTL · Perso-Arabic · ۰–۹',
    ttsStyleHint: 'Read in clear, measured literary Kashmiri with calm documentary pacing.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'sd',
    bcp47: 'sd-IN',
    direction: 'rtl',
    nativeLabel: 'سنڌي (باب)',
    englishLabel: 'Sindhi',
    scriptTag: 'RTL · Perso-Arabic · ۰–۹',
    ttsStyleHint: 'Read in articulate, poised literary Sindhi with steady audiobook narration.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'ne',
    bcp47: 'ne-IN',
    direction: 'ltr',
    nativeLabel: 'नेपाली (अध्याय)',
    englishLabel: 'Nepali',
    scriptTag: 'Devanagari · ०–९',
    ttsStyleHint: 'Read in crisp, articulate literary Nepali with measured storytelling cadence.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'kok',
    bcp47: 'kok-IN',
    direction: 'ltr',
    nativeLabel: 'कोंकणी (अध्याय)',
    englishLabel: 'Konkani',
    scriptTag: 'Devanagari · ०–९',
    ttsStyleHint: 'Read in natural, clear literary Konkani with poised documentary pacing.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'mai',
    bcp47: 'mai-IN',
    direction: 'ltr',
    nativeLabel: 'मैथिली (अध्याय)',
    englishLabel: 'Maithili',
    scriptTag: 'Devanagari · ०–९',
    ttsStyleHint: 'Read in lyrical, articulate literary Maithili with steady audiobook cadence.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'doi',
    bcp47: 'doi-IN',
    direction: 'ltr',
    nativeLabel: 'डोगरी (अध्याय)',
    englishLabel: 'Dogri',
    scriptTag: 'Devanagari · ०–९',
    ttsStyleHint: 'Read in clear, steady literary Dogri with measured documentary narration.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'brx',
    bcp47: 'brx-IN',
    direction: 'ltr',
    nativeLabel: 'बड़ो (अध्याय)',
    englishLabel: 'Bodo',
    scriptTag: 'Devanagari · ०–९',
    ttsStyleHint: 'Read in clear, poised literary Bodo with steady documentary cadence.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'mni',
    bcp47: 'mni-IN',
    direction: 'ltr',
    nativeLabel: 'ꯃꯩꯇꯩꯂꯣꯟ (ꯄꯟꯗꯨꯞ)',
    englishLabel: 'Manipuri (Meitei)',
    scriptTag: 'Meetei Mayek · ꯰–꯹',
    ttsStyleHint: 'Read in articulate, poised Manipuri (Meiteilon) with measured literary narration.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  {
    code: 'sat',
    bcp47: 'sat-IN',
    direction: 'ltr',
    nativeLabel: 'ᱥᱟᱱᱛᱟᱲᱤ (ᱦᱟᱹᱴᱤᱧ)',
    englishLabel: 'Santali',
    scriptTag: 'Ol Chiki · ᱐–᱙',
    ttsStyleHint: 'Read in clear, steady literary Santali with calm documentary pacing.',
    disableDropCapFloat: true,
    wordBreakMode: 'space',
  },
  ...EUROPEAN_LANGUAGE_OPTIONS,
];

export interface LocalizedChapterOverride {
  title: string;
  dateline: string;
  location: string;
  artifact: string;
  transitDetail: string;
  leadIn: string;
  openingRest: string;
}

export interface LanguageStrings {
  metadata: BookMetadata;
  frontMatterLabel: string;
  frontMatterTitle: string;
  frontMatterSubheading: string;
  frontMatterIntro: string;
  frontMatterRosterCaption: string;
  rosterHeaders: [string, string, string, string];
  chapterWord: string;
  appendixALabel: string;
  appendixATitle: string;
  appendixASubheading: string;
  appendixAIntro: string;
  appendixATableCaption: string;
  appendixATableHeaders: [string, string, string, string];
  appendixBLabel: string;
  appendixBTitle: string;
  appendixBSubheading: string;
  figurePrefix: string;
  tablePrefix: string;
  footnotesHeading: string;
  contentsHeading: string;
  reportClassEven: string;
  reportClassOdd: string;
  reportLabels: { from: string; to: string; subj: string; body: string; redaction: string };
  reportBodyTemplate: (transit: string) => string;
  reportRedactionText: string;
  letterSalutation: (name: string) => string;
  letterPara1: (artifact: string) => InlineRun[];
  letterPara2: () => InlineRun[];
  letterSignoff: string;
  listTitlePrefix: string;
  listCopy: {
    l0a: (station: string, artifact: string) => InlineRun[];
    l1a: InlineRun[];
    l2a: InlineRun[];
    l3a: InlineRun[];
    l3b: InlineRun[];
    l1b: (transit: string) => InlineRun[];
    l0b: (location: string) => InlineRun[];
    l1c: (protagonist: string, counterpart: string) => InlineRun[];
  };
  tableCopy: {
    caption: (num: number, location: string, station: string) => string;
    headers: [string, string, string, string];
    nestedCaption: string;
    nestedHeaders: [string, string];
    primaryInspection: string;
    examinedPrefix: (artifact: string) => string;
    secondaryWitness: string;
    confirmedChainLines: InlineRun[];
    mergedSummary: string;
    onClock: string;
  };
  quoteText: string;
  quoteAttribution: (roman: string, num: number) => string;
  footnoteTemplates: {
    chapterAnchor: (roman: string, dateline: string, location: string, transit: string) => InlineRun[];
    archivalRef: (station: string, beat: number) => InlineRun[];
    typographicAudit: InlineRun[];
    custodyEntry: (artifact: string) => InlineRun[];
    cartographicPrecision: InlineRun[];
    teletypeNote: (station: string) => InlineRun[];
    tableNote: (num: number) => InlineRun[];
    listNote: InlineRun[];
    sceneVerification: (station: string, scene: number, folio: number) => InlineRun[];
    appendixAFootnote: InlineRun[];
  };
  sceneSubheadings: string[];
  chapters: LocalizedChapterOverride[];
  coreBeats: ((ctx: {
    roman: string;
    num: number;
    stationCode: string;
    location: string;
    protagonist: string;
    counterpart: string;
    artifact: string;
    transitDetail: string;
    beat: number;
    fnId?: string;
  }) => InlineRun[][])[];
  expansionParagraphs: ((ctx: {
    roman: string;
    num: number;
    stationCode: string;
    location: string;
    protagonist: string;
    counterpart: string;
    artifact: string;
    transitDetail: string;
    sceneIdx: number;
    paraIdx: number;
  }) => InlineRun[])[];
  plateCaptions: Record<string, { title: string; caption: string }>;
}

const ENGLISH_PACK: LanguageStrings = {
  metadata: {
    title: 'The Meridian Ledger',
    subtitle: 'A Cold-War Cartographic Chronicle & Cross-Format Typesetting Benchmark',
    series: 'Northbridge Archival Monograph Series · Volume I',
    author: 'Clara Halvorsen',
    imprint: 'Northbridge Archival Press, Zurich & Vienna',
    isbn: '978-0-9984120-7-4',
    edition: 'Torture-Test Reference Edition (RTF 1.9 / OOXML / ODF 1.3 / EPUB 3.0)',
    language: 'en-US',
    languageCode: 'en',
    direction: 'ltr',
    publishedDate: '2026-11-20',
  },
  frontMatterLabel: 'Front Matter',
  frontMatterTitle: 'Editorial Brief & Chronology',
  frontMatterSubheading: 'Editorial & Cross-Format Verification Brief',
  frontMatterIntro:
    'is a full-scale 100,000+ word literary stress-test manuscript crafted to audit RTF, DOCX, ODT, HTML, Markdown, Plain Text, and EPUB 3.0 conversion engines under realistic editorial pressure. Every chapter unites strict Cold-War cartographic continuity with deep nested tables, four-level custom Unicode lists, monospaced teletype intercepts, epistolary correspondence, full-resolution archival photographs, and bidirectional footnotes.',
  frontMatterRosterCaption: 'Table 0.1 — Principal Operatives, Tells & Opening Station Coordinates',
  rosterHeaders: ['Operative', 'Editorial Role', 'Tracked Habit / Tell', 'Opening Station'],
  chapterWord: 'Chapter',
  appendixALabel: 'Appendix A',
  appendixATitle: 'Master Chronology & Nested Table Stress Matrix',
  appendixASubheading: 'A.1 Deeply Nested Table & Cell-Merge Stress Matrix',
  appendixAIntro:
    'This appendix aggregates the operational cipher keys, rail border checkpoints, and nested sub-tables required to verify whether an RTF-to-EPUB or OOXML-to-EPUB engine correctly preserves horizontal column spans, vertical row spans, repeating header rows, right-aligned tabular numerals, and embedded nested sub-tables.',
  appendixATableCaption: 'Table A.1 — Master Twelve-Station Chronological & Cipher Stress Matrix',
  appendixATableHeaders: ['Station', 'Timestamp (CET)', 'Primary Artifact & Nested Telemetry', 'Cipher Checksum'],
  appendixBLabel: 'Appendix B',
  appendixBTitle: 'Typography, Unicode Surrogate & Parity Verification Suite',
  appendixBSubheading: 'B.1 Cross-Platform Typography & Inline Stacking Torture Bench',
  figurePrefix: 'Figure',
  tablePrefix: 'Table',
  footnotesHeading: 'Chapter Footnotes',
  contentsHeading: 'Contents',
  reportClassEven: 'ARCHIVAL TELETYPE · RESTRICTED',
  reportClassOdd: 'COURIER INTERCEPT · VERIFIED',
  reportLabels: { from: 'FROM: ', to: 'TO:   ', subj: 'SUBJ: ', body: 'BODY: ', redaction: 'REDACTION: ' },
  reportBodyTemplate: (transit) =>
    `TRANSIT CONFIRMED (${transit}). THREE COPPERPLATE IMPRESSIONS CHECKED AGAINST MASTER FOUNDRY PROOF. TWO ANOMALIES FLAGGED IN SOUNDING COLUMN IV. RETAIN ORIGINAL SEALED ENVELOPE UNTIL RECONCILIATION.`,
  reportRedactionText: '[COURIER ALIAS EXPUNGED BY PROTOCOL 7B]',
  letterSalutation: (name) => `My dear ${name},`,
  letterPara1: (artifact) => [
    { text: 'I am writing by hand before the night courier closes the canvas pouch, because the telegraph office here keeps carbon copies of every commercial cable longer than forty words. The examination of ', italic: true },
    { text: artifact, italic: true, bold: true },
    { text: ' confirmed our worst suspicion: someone with access to the original press matrices altered the meridian legend before the coastal edition reached the bindery.', italic: true },
  ],
  letterPara2: () => [
    { text: 'Keep the second brass key sewn inside your coat lining and do not trust any timetable that omits the customs dwell at the border. I will meet you at the next station listed in the ', italic: true },
    { text: 'Meridian Ledger', italic: true, smallCaps: true },
    { text: ' once I have reconciled the final proofing sheet.', italic: true },
  ],
  letterSignoff: 'With utmost vigilance,',
  listTitlePrefix: 'Operational Verification Hierarchy',
  listCopy: {
    l0a: (station, artifact) => [
      { text: `Primary Archival Audit (${station}): `, bold: true },
      { text: `Verify physical integrity of ${artifact} under raking light.` },
    ],
    l1a: [
      { text: 'Paper & Watermark Inspection: ', italic: true },
      { text: 'Confirm 115 gsm rag-cotton stock with vertical chain spacing at 26.5 mm.' },
    ],
    l2a: [
      { text: 'Micro-Typography Check: ', smallCaps: true },
      { text: 'Audit ligatures (' },
      { text: 'ﬁ, ﬂ, ﬃ', mono: true },
      { text: '), kerning pairs, and drop-cap baseline alignment.' },
    ],
    l3a: [
      { text: 'Level-4 Terminal Leaf: ', bold: true, color: 'accent' },
      { text: 'Record variance in ' },
      { text: '±0.05 pt', mono: true },
      { text: ' increments; reject any sheet showing photographic halftone dots.' },
    ],
    l3b: [
      { text: 'Level-4 Cross-Check: ', bold: true },
      { text: 'Verify recto/verso folio alignment and outer-edge page numeral placement.' },
    ],
    l1b: (transit) => [
      { text: 'Chronological Anchor Audit: ', italic: true },
      { text: `Validate ${transit} against the master timetable.` },
    ],
    l0b: (location) => [
      { text: 'Custodial Handoff Protocol: ', bold: true },
      { text: `Log active aliases, physical condition, and sealed dispatch weight prior to departure from ${location}.` },
    ],
    l1c: (protagonist, counterpart) => [
      { text: 'Dual-Signature Verification: ', italic: true },
      { text: `${protagonist} and ${counterpart} countersign duplicate slips in indelible ink.` },
    ],
  },
  tableCopy: {
    caption: (num, location, station) => `Table ${num}.1 — ${location} Chronology, Transit & Bearing Reconciliation (${station})`,
    headers: ['Index', 'Operational Event & Location', 'Verification Evidence & Nested Audit', 'Time / Variance'],
    nestedCaption: 'Sub-Table: Micro-Bearing Breakdown',
    nestedHeaders: ['Axis', 'Delta (arcsec)'],
    primaryInspection: 'Primary Inspection — ',
    examinedPrefix: (artifact) => `Examined ${artifact}; cross-checked witness seal.`,
    secondaryWitness: 'Secondary Witness — ',
    confirmedChainLines: [
      { text: 'Confirmed ' },
      { text: 'chain-line spacing', underline: true },
      { text: ' and ink density against Foundry Sheet IV.' },
    ],
    mergedSummary: 'Merged Corridor Summary: ',
    onClock: 'ON CLOCK',
  },
  quoteText:
    '“Nothing vanishes from a properly kept print room. Even when a galley is pied and melted back into the pot, the impression it leaves in the pressman’s ink consumption log and the dampened rag paper stack remains legible to anyone patient enough to weigh the reams.”',
  quoteAttribution: (roman, num) => `— Marginalia attributed to Dr. Tomas Berek, Inventory Folio ${roman}.${num}`,
  footnoteTemplates: {
    chapterAnchor: (roman, dateline, location, transit) => [
      { text: `Chapter ${roman} Chronological Anchor: `, bold: true },
      { text: `${dateline} · ${location}. Transit verified: ${transit}.` },
    ],
    archivalRef: (station, beat) => [
      { text: `Archival Cross-Reference (${station}/${String(beat + 1).padStart(2, '0')}): `, bold: true },
      { text: 'Verified against the ' },
      { text: 'Northbridge Master Chronology', italic: true },
      { text: '; transit delta audited to ±2 minutes under the ' },
      { text: 'One Clock', smallCaps: true },
      { text: ' protocol.' },
    ],
    typographicAudit: [
      { text: 'Typographic Audit Note: ', bold: true },
      { text: 'Original manuscript specimen employs ' },
      { text: '11 pt serif body prose', italic: true },
      { text: ' with ' },
      { text: '1.42× leading', mono: true },
      { text: ' and strict widow/orphan suppression.' },
    ],
    custodyEntry: (artifact) => [
      { text: 'Chain-of-Custody Entry: ', bold: true },
      { text: 'Item logged as ' },
      { text: artifact, italic: true },
      { text: '; physical condition unchanged since previous volume handoff.' },
    ],
    cartographicPrecision: [
      { text: 'Cartographic Precision Remark: ', bold: true },
      { text: 'Triangulation residual measured at ' },
      { text: 'σ = 0.018″', mono: true },
      { text: ' across three fixed benchmarks; see Appendix A for full nested matrix reconciliation.' },
    ],
    teletypeNote: (station) => [
      { text: `Teletype Provenance (${station}): `, bold: true },
      { text: 'Transmitted via 5-unit Baudot wire; monospaced Courier styling preserved across formats.' },
    ],
    tableNote: (num) => [
      { text: `Table ${num}.1 Audit Note: `, bold: true },
      { text: 'Anchored inside a merged table cell to stress-test converter footnote extraction from tabular markup.' },
    ],
    listNote: [
      { text: 'Custom List Marker Note: ', bold: true },
      { text: 'Uses four distinct Unicode glyphs (◆, ◇, ❧, ▸) declared in RTF \\listtable and OOXML numbering.xml.' },
    ],
    sceneVerification: (station, scene, folio) => [
      { text: `Editorial Verification (${station} · Scene ${scene}): `, bold: true },
      { text: `Cross-checked against Folio ${folio}; chronological transit math and character knowledge bounds verified.` },
    ],
    appendixAFootnote: [
      { text: 'Appendix A Footnote inside Nested Table Cell: ', bold: true },
      { text: 'Converters frequently drop footnotes anchored inside table cells. Verify that this note resolves bidirectionally in your target EPUB reader.' },
    ],
  },
  sceneSubheadings: [
    'Archival Provenance & Paper Forensics',
    'Transit Timetable & Border Reconciliation',
    'The Foundry Impression Audit',
    'Cipher Frequency & Relay Verification',
    'Custodial Handoff & Alleyway Surveillance',
    'Marginalia, Tells & Behavioral Continuity',
    'Pressroom Galley Proof Comparison',
    'Nocturnal Dispatch & Station Log',
    'Cartographic Bearing Triangulation',
    'Bindery Stitch & Watermark Inspection',
    'Diplomatic Pouch Weight Discrepancy',
    'Final Station Tally Before Departure',
  ],
  chapters: [
    {
      title: 'The Copperplate Inventory at Ringstrasse',
      dateline: 'Sunday, 14 October 1962 · 07:15 CET',
      location: 'Vienna, First District',
      artifact: 'the engraved 1938 bathymetric plate of the Upper Adriatic',
      transitDetail: 'Express Rail 412 departing Südbahnhof at 11:05 CET (4h 35m to Graz)',
      leadIn: 'Before the morning tram',
      openingRest: 'cleared the frosted rails along the Ringstrasse, Henrik Lindholm unlocked the cedar map cabinet and verified that the brass seal on drawer fourteen had been turned a quarter-millimetre past its witness scratch.',
    },
    {
      title: 'Manifests of the Graz Siding',
      dateline: 'Monday, 12 November 1962 · 15:40 CET',
      location: 'Graz, Mur Valley Depot',
      artifact: 'a wax-sealed freight bill carrying two conflicting tare weights',
      transitDetail: 'Night Freight 88 south via Spielfeld border checkpoint (border dwell 52 minutes)',
      leadIn: 'Rain struck the iron',
      openingRest: 'canopy of Platform Two in steady vertical curtains while Inspector Emil Varga laid the carbon-copy manifest beside a brass vernier caliper and pointed without speaking to the altered kilogram column.',
    },
    {
      title: 'Soundings Off Molo Audace',
      dateline: 'Tuesday, 13 November 1962 · 06:15 CET',
      location: 'Trieste, Free Port Sector',
      artifact: 'the hollowed Admiralty tide almanac bound in slate buckram',
      transitDetail: 'Coastal steamer San Marco arriving Berth 4 at 06:00 CET; customs inspection 25 minutes',
      leadIn: 'Salt mist drifted across',
      openingRest: 'the stone bollards of Molo Audace as Marta Kováč counted four long pulls from the customs launch whistle, confirming that the harbor master had delayed the northern berth clearance by exactly eighteen minutes.',
    },
    {
      title: 'The Photostat Substitution in Venice',
      dateline: 'Wednesday, 14 November 1962 · 19:30 CET',
      location: 'Venice, Dorsoduro Bindery',
      artifact: 'a bromide contact print trimmed three points narrower than its linen guard',
      transitDetail: 'Direct Rapido 19 from Trieste Centrale to Venezia Santa Lucia (2h 08m)',
      leadIn: 'Under the amber safelight',
      openingRest: 'of the Dorsoduro bindery, Dr. Tomas Berek held both sheets at a fifteen-degree raking angle until the faint rag-cotton chain lines betrayed which survey had been struck from copper and which had been photographed.',
    },
    {
      title: 'Night Sleeper Across the Gotthard',
      dateline: 'Thursday, 15 November 1962 · 02:10 CET',
      location: 'Chiasso–Airolo Rail Corridor',
      artifact: 'a punctured dining-car receipt stamped with four rail-zone numerals',
      transitDetail: 'Gotthard Night Express (Milan–Zurich), 15 km tunnel transit 14 minutes',
      leadIn: 'At the Swiss customs',
      openingRest: 'halt in Chiasso, Henrik Lindholm kept his left hand resting flat on the brass luggage clasp—the steady habit his colleagues recognized whenever he was counting footsteps along a dark corridor rather than checking his watch.',
    },
    {
      title: 'The Bahnhofstrasse Safe Deposit Ledger',
      dateline: 'Thursday, 15 November 1962 · 09:05 CET',
      location: 'Zurich, Vault Annex Three',
      artifact: 'the dual-key custodial log covering October through November 1962',
      transitDetail: 'Zurich HB arrival 08:20 CET; foot transit via Bahnhofstrasse 18 minutes',
      leadIn: 'Vault Annex Three smelled',
      openingRest: 'of dry cedar shavings and mineral oil as Nadine Orell turned the folio ledger to page ninety-four and traced the signature that had been entered in iron-gall ink thirty-six hours before the signatory cleared Zurich customs.',
    },
    {
      title: 'Telegraph Frequencies Over Bern',
      dateline: 'Friday, 16 November 1962 · 14:20 CET',
      location: 'Bern, Federal Telegraph Exchange',
      artifact: 'a perforated five-channel Baudot tape spliced at frame 118',
      transitDetail: 'Intercity Zurich–Bern (1h 28m); tram line 9 to Helvetiaplatz',
      leadIn: 'Inside the acoustic booth',
      openingRest: 'of the Federal Exchange, Marta Kováč fed the ivory paper ribbon through the manual reader and marked the exact second when the carrier pulse stepped six kilocycles below the published maritime weather band.',
    },
    {
      title: 'Type Metal at the Basel Foundry',
      dateline: 'Saturday, 17 November 1962 · 10:45 CET',
      location: 'Basel, Kleinbasel Press Quarter',
      artifact: 'a galley proof struck from mismatched 11-point Garamond matrices',
      transitDetail: 'Bern–Basel SBB Express (1h 12m); Rhine ferry crossing 6 minutes',
      leadIn: 'Lead antimony cooled in',
      openingRest: 'narrow silver ingots along the casting bench while Dr. Tomas Berek magnified the italic lowercase g on the counterfeit hydrographic table, pointing out a bowl terminal forged in Leipzig rather than Basel.',
    },
    {
      title: 'The Diplomatic Pouch at Geneva',
      dateline: 'Saturday, 17 November 1962 · 16:30 CET',
      location: 'Geneva, Quai du Mont-Blanc',
      artifact: 'a canvas dispatch sack whose lead crimp bore an inverted foundry mark',
      transitDetail: 'Basel–Geneva direct train via Biel/Bienne (2h 54m)',
      leadIn: 'Mist rose off Lake',
      openingRest: 'Geneva in slow translucent ribbons as Nadine Orell compared the lead seal from the Vienna courier pouch against the brass die impression recorded in the Ministry registry eleven months earlier.',
    },
    {
      title: 'Alpine Switchbacks Above Innsbruck',
      dateline: 'Sunday, 18 November 1962 · 21:15 CET',
      location: 'Innsbruck, Brenner Approach',
      artifact: 'a linen-backed contour map scored along the 1,400-metre isobar',
      transitDetail: 'Arlberg Express Zurich–Innsbruck (3h 55m); snow chain checkpoint 18 minutes',
      leadIn: 'Snow gathered along the',
      openingRest: 'telephone insulators above the Brenner approach while Henrik Lindholm checked the odometer against his pocket timetable, calculating that a courier car leaving Bolzano at dusk could not reach Innsbruck before twenty-two hundred.',
    },
    {
      title: 'Audit of the Prague Embankment',
      dateline: 'Monday, 19 November 1962 · 13:50 CET',
      location: 'Prague, Vltava Archival Annex',
      artifact: 'the missing third column of the Danube triangulation ledger',
      transitDetail: 'Salzburg–Linz–České Budějovice rail transfer (6h 40m including border passport control)',
      leadIn: 'River barges pushed gray',
      openingRest: 'ice floes beneath the stone piers of the Vltava as Marta Kováč aligned the translucent tracing vellum over the municipal flood register and watched three omitted triangulation stations snap into collinearity.',
    },
    {
      title: 'Reconciliation at the Berlin Sector Line',
      dateline: 'Monday, 19 November 1962 · 22:00 CET',
      location: 'Berlin, Sector Crossing Charlie',
      artifact: 'the reconciled master folio uniting copperplate, proof, and cipher log',
      transitDetail: 'Overnight corridor courier Prague–Dresden–Berlin (7h 15m; two transit inspections)',
      leadIn: 'Arc lamps cast crisp',
      openingRest: 'geometry across the wet paving stones of the sector crossing while Henrik Lindholm closed the buckram ledger, knowing that every bearing, every transit window, and every altered figure now answered to one unbroken clock.',
    },
  ],
  coreBeats: [
    (c) => [
      [
        { text: `${c.protagonist} spread the translucent survey sheet across the oak drafting table at ${c.location}, weighing its corners with four cylindrical brass plumb weights so the damp air would not curl the linen backing. Every pencil tick along the western margin corresponded to a verified rail or maritime arrival logged in ` },
        { text: c.transitDetail, italic: true },
        { text: ', leaving no unbudgeted hours between border checkpoints.' },
        ...(c.fnId ? [{ text: '', footnoteId: c.fnId }] : []),
        { text: ` Across the table, ${c.counterpart} compared the engraved meridian scale against ${c.artifact}, noting that a deliberate displacement of four seconds of arc—barely visible to an untrained reader—shifted the anchorage soundings by more than ninety metres.` },
      ],
      [
        { text: `“An adversary who substitutes an entire chart invites immediate suspicion,” ${c.counterpart} remarked quietly, tapping the ` },
        { text: 'recto', italic: true },
        { text: ' folio number with the flat of a bone folder. “Far cleaner to preserve the typography, mimic the paper grain, and falsify a single sounding column where no harbor pilot checks twice.” ' },
        { text: `${c.protagonist} entered the discrepancy under index ` },
        { text: `${c.stationCode}-REF-${(c.beat + 1) * 17}`, mono: true },
        { text: ', marking the earlier assumption as ' },
        { text: 'unverified corridor noise', strike: true },
        { text: ' and replacing it with the confirmed barometric reading from station ' },
        { text: c.stationCode, bold: true },
        { text: '.' },
      ],
    ],
    (c) => [
      [
        { text: `The ledger entry did not rely on instinct or hearsay; each conclusion had to earn its place on the page through physical trace evidence. In the lower drawer of the registry desk lay three stamped receipts, a torn customs declaration from ` },
        { text: c.location, bold: true },
        { text: `, and a narrow slip of onionskin bearing an inked tally of ink-plate impressions. When ${c.protagonist} aligned the tally against the press-run schedule, two unaccounted proofs emerged between midnight and ` },
        { text: '03:40 CET', mono: true },
        { text: '.' },
        ...(c.fnId ? [{ text: '', footnoteId: c.fnId }] : []),
      ],
      [
        { text: `Following the bindery audit, ${c.counterpart} reviewed the ` },
        { text: 'Knowledge Matrix', smallCaps: true },
        { text: ` governing which stations had received the revised frequency schedule. Only two clerks in ${c.location} held keys to the cipher drawer, yet the intercepted courier dispatch carried an amendment issued twelve hours before the diplomatic pouch arrived.` },
      ],
    ],
    (c) => [
      [
        { text: `Outside the archive windows, dusk settled over the stone cornices of ${c.location}. ${c.protagonist} packed the folding brass magnifier, two unused sealing-wax sticks, and ${c.artifact} into the oilcloth portfolio, verifying every item against the handoff inventory before snapping the strap shut.` },
        ...(c.fnId ? [{ text: '', footnoteId: c.fnId }] : []),
      ],
      [
        { text: `Before departing, ${c.protagonist} drafted a concise confirmation slip in ` },
        { text: 'Courier-style block capitals', bold: true, italic: true },
        { text: ` and tucked it behind the spine lining of the station timetable. If ${c.counterpart} reached the exchange before sunrise, the slip would verify that the secondary transmitter remained locked to ` },
        { text: '4,812.5 kHz', mono: true },
        { text: ' with an attenuation ceiling of ' },
        { text: '−14 dBm', mono: true },
        { text: '.' },
      ],
    ],
    (c) => [
      [
        { text: `On the second pass through the correspondence archive, ${c.counterpart} noticed a subtle quirk in the clerk’s marginal notations: whenever a shipment crossed an Alpine rail frontier, the scribe switched from standard Roman numerals to underlined Arabic digits (` },
        { text: '14', underline: true },
        { text: ', ' },
        { text: '27', underline: true },
        { text: ', ' },
        { text: '41', underline: true },
        { text: '), and inserted a dotted-underline check beneath the customs stamp (' },
        { text: 'VERIFIED', dottedUnderline: true },
        { text: ').' },
        ...(c.fnId ? [{ text: '', footnoteId: c.fnId }] : []),
      ],
      [
        { text: `“Notice the spacing after the em-dash,” ${c.protagonist} observed, sliding the loupe toward ${c.counterpart}. “In the authentic Vienna editions, the compositor sets closed em-dashes—like this—without hairline gaps, whereas the forged sheets insert wide word spaces around en-dashes.”` },
      ],
    ],
  ],
  expansionParagraphs: [
    (c) => [
      { text: `During dossier pass ${c.roman}.${c.sceneIdx + 1}.${c.paraIdx + 1}, ${c.protagonist} set the vernier divider to exactly fourteen millimetres and walked its steel points across the coastal contour lines recorded at ${c.location}. Every third meridian hatch showed a faint double-strike burr where an inexperienced engraver had attempted to deepen the copper trench without annealing the plate first. Beside the magnifier rested ` },
      { text: c.artifact, italic: true },
      { text: ', its linen edge still carrying the faint graphite smudge left by the archivist who had catalogued the drawer before the November embargo took effect. By cross-referencing the pressman’s ink requisition slip against the customs ledger for ' },
      { text: c.transitDetail, bold: true },
      { text: `, ${c.protagonist} established that only a ninety-minute window existed in which the counterfeit proof could have been dampened, pulled on a hand cylinder press, and dried flat enough to evade immediate detection at the frontier.` },
    ],
    (c) => [
      { text: `${c.counterpart} leaned forward over the green baize desk lamp and checked column ${c.sceneIdx + 2} of the station register. Unlike the careless commercial prints sold in harbor kiosks, this specimen preserved the exact ` },
      { text: '11-point old-style serif', smallCaps: true },
      { text: ' proportions, balanced verso-to-recto margins, and even the hairline rules framing the tidal footnotes. Yet a human eye trained in foundry practice could still catch the forgery: the italic ampersand leaned two degrees steeper than the Zurich punchcutter’s matrix, and the superscript numeral ' },
      { text: `${((c.sceneIdx + c.paraIdx) % 9) + 1}`, superscript: true },
      { text: ` sat half a point too high above the cap height. “Whoever financed this plate hired a first-rate typesetter,” ${c.counterpart} murmured, entering confirmation code ` },
      { text: `${c.stationCode}-${(c.sceneIdx + 1) * 10 + c.paraIdx}`, mono: true },
      { text: ' into the ledger, “and still forgot that copper remembers the hand that cut it.”' },
    ],
    (c) => [
      { text: `Outside the stone archway of ${c.location}, evening traffic thinned to an occasional municipal tram and the steady tread of night watchmen checking cellar grates. Inside the quiet reading room, the operational rule remained absolute: no character could act on information unless it had arrived through a documented dispatch, a physical artifact, or direct observation on the page. Accordingly, ${c.protagonist} refused to guess which clerk had altered the freight weights until the carbon triplicate arrived in the evening pouch, exposing an erased decimal point that turned ` },
      { text: '48.20 kg', mono: true },
      { text: ' into ' },
      { text: '482.0 kg', strike: true },
      { text: ' ' },
      { text: '48.20 kg (reconciled)', bold: true },
      { text: ', concealing the mass of two boxed copper printing plates.' },
    ],
    (c) => [
      { text: `Across the central European corridor, winter weather complicated every schedule without excusing a single lapse in chronological arithmetic. A courier departing ${c.location} on the early express still faced passport inspection, locomotive coupling delays, and a mandatory forty-minute customs clearance whenever diplomatic crates accompanied commercial mail. ${c.counterpart} plotted each segment on a ruled foolscap sheet, marking railway gradients in charcoal and telegraph relay intervals in cobalt ink so parallel chapters aligned cleanly down to the quarter hour without paradox.` },
    ],
    (c) => [
      { text: `In the margins of folio ${c.num * 10 + c.sceneIdx + c.paraIdx}, ${c.protagonist} discovered a minute geometric mark—an eight-pointed compass star enclosing a black diamond—stamped cleanly in archival indigo just beyond the gutter rule. Rather than treating the emblem as decorative ornament, ${c.protagonist} measured its diameter (` },
      { text: '14.2 mm', mono: true },
      { text: '), noted the faint nick along the northeast ray, and logged it in the ' },
      { text: 'Chekhov Artifact Ledger', italic: true },
      { text: '. Every planted object had to carry its physical weight all the way to the sector crossing in Berlin.' },
    ],
    (c) => [
      { text: `At twenty minutes past the hour, the teletype receiver in the alcove clattered to life, feeding a narrow strip of buff paper across the wooden catch tray. ${c.counterpart} tore the strip cleanly along the brass serration bar and translated the five-figure cipher groups using the one-time transposition square assigned to station ` },
      { text: c.stationCode, bold: true },
      { text: '. The message confirmed that an opposing bureau had cleared the dead drop six hours ahead of schedule because their maritime division needed authentic Trieste soundings before the winter convoy timetable locked at midnight.' },
    ],
  ],
  plateCaptions: {},
};

// Helper to build rich localized packs cleanly for all non-English languages
export interface CompactLocaleInput {
  code: ManuscriptLanguage;
  bcp47: string;
  direction: TextDirection;
  title: string;
  subtitle: string;
  series: string;
  imprint: string;
  edition: string;
  frontMatterLabel: string;
  frontMatterTitle: string;
  frontMatterSubheading: string;
  frontMatterIntro: string;
  frontMatterRosterCaption: string;
  rosterHeaders: [string, string, string, string];
  chapterWord: string;
  appendixALabel: string;
  appendixATitle: string;
  appendixASubheading: string;
  appendixAIntro: string;
  appendixATableCaption: string;
  appendixATableHeaders: [string, string, string, string];
  appendixBLabel: string;
  appendixBTitle: string;
  appendixBSubheading: string;
  figurePrefix: string;
  tablePrefix: string;
  footnotesHeading: string;
  contentsHeading: string;
  reportClassEven: string;
  reportClassOdd: string;
  reportLabels: { from: string; to: string; subj: string; body: string; redaction: string };
  reportBodyTemplate: (transit: string) => string;
  reportRedactionText: string;
  letterSalutation: (name: string) => string;
  letterPara1Parts: [string, string];
  letterPara2Parts: [string, string];
  letterSignoff: string;
  listTitlePrefix: string;
  listLabels: {
    audit: string;
    auditRest: (artifact: string) => string;
    paper: string;
    paperRest: string;
    micro: string;
    microRest: string;
    leaf: string;
    leafRest: string;
    cross: string;
    crossRest: string;
    chrono: string;
    chronoRest: (transit: string) => string;
    custody: string;
    custodyRest: (loc: string) => string;
    dual: string;
    dualRest: (p: string, q: string) => string;
  };
  tableLabels: {
    caption: (num: number, loc: string, st: string) => string;
    headers: [string, string, string, string];
    nestedCaption: string;
    nestedHeaders: [string, string];
    primary: string;
    examined: (artifact: string) => string;
    witness: string;
    confirmedPrefix: string;
    chainLines: string;
    confirmedSuffix: string;
    merged: string;
    onClock: string;
  };
  quoteText: string;
  quoteAttrPrefix: string;
  footnoteLabels: {
    anchor: (roman: string, d: string, l: string, t: string) => string;
    ref: (st: string, b: number) => string;
    typo: string;
    custody: (artifact: string) => string;
    carto: string;
    teletype: (st: string) => string;
    table: (num: number) => string;
    list: string;
    scene: (st: string, sc: number, f: number) => string;
    appA: string;
  };
  sceneSubheadings: string[];
  chapters: LocalizedChapterOverride[];
  proseTemplates: {
    beat1a: (p: string, q: string, loc: string, transit: string, art: string) => [string, string, string];
    beat1b: (p: string, q: string, st: string) => [string, string, string, string];
    beat2a: (p: string, loc: string) => [string, string];
    beat2b: (q: string, loc: string) => [string, string];
    beat3a: (p: string, loc: string, art: string) => string;
    beat3b: (p: string, q: string) => [string, string, string];
    beat4a: (q: string) => [string, string];
    beat4b: (p: string, q: string) => string;
    exp1: (p: string, loc: string, roman: string, s: number, idx: number, art: string, transit: string) => [string, string, string];
    exp2: (q: string, s: number, st: string) => [string, string, string, string];
    exp3: (p: string, loc: string) => [string, string, string];
    exp4: (q: string, loc: string) => string;
    exp5: (p: string, folio: number) => [string, string, string];
    exp6: (q: string, st: string) => [string, string];
  };
  plateCaptions: Record<string, { title: string; caption: string }>;
}

export function buildCompactPack(inp: CompactLocaleInput): LanguageStrings {
  return {
    metadata: {
      title: inp.title,
      subtitle: inp.subtitle,
      series: inp.series,
      author: 'Clara Halvorsen',
      imprint: inp.imprint,
      isbn: '978-0-9984120-7-4',
      edition: inp.edition,
      language: inp.bcp47,
      languageCode: inp.code,
      direction: inp.direction,
      publishedDate: '2026-11-20',
    },
    frontMatterLabel: inp.frontMatterLabel,
    frontMatterTitle: inp.frontMatterTitle,
    frontMatterSubheading: inp.frontMatterSubheading,
    frontMatterIntro: inp.frontMatterIntro,
    frontMatterRosterCaption: inp.frontMatterRosterCaption,
    rosterHeaders: inp.rosterHeaders,
    chapterWord: inp.chapterWord,
    appendixALabel: inp.appendixALabel,
    appendixATitle: inp.appendixATitle,
    appendixASubheading: inp.appendixASubheading,
    appendixAIntro: inp.appendixAIntro,
    appendixATableCaption: inp.appendixATableCaption,
    appendixATableHeaders: inp.appendixATableHeaders,
    appendixBLabel: inp.appendixBLabel,
    appendixBTitle: inp.appendixBTitle,
    appendixBSubheading: inp.appendixBSubheading,
    figurePrefix: inp.figurePrefix,
    tablePrefix: inp.tablePrefix,
    footnotesHeading: inp.footnotesHeading,
    contentsHeading: inp.contentsHeading,
    reportClassEven: inp.reportClassEven,
    reportClassOdd: inp.reportClassOdd,
    reportLabels: inp.reportLabels,
    reportBodyTemplate: inp.reportBodyTemplate,
    reportRedactionText: inp.reportRedactionText,
    letterSalutation: inp.letterSalutation,
    letterPara1: (artifact) => [
      { text: inp.letterPara1Parts[0], italic: true },
      { text: artifact, italic: true, bold: true },
      { text: inp.letterPara1Parts[1], italic: true },
    ],
    letterPara2: () => [
      { text: inp.letterPara2Parts[0], italic: true },
      { text: inp.title, italic: true, smallCaps: true },
      { text: inp.letterPara2Parts[1], italic: true },
    ],
    letterSignoff: inp.letterSignoff,
    listTitlePrefix: inp.listTitlePrefix,
    listCopy: {
      l0a: (st, art) => [
        { text: `${inp.listLabels.audit} (${st}): `, bold: true },
        { text: inp.listLabels.auditRest(art) },
      ],
      l1a: [
        { text: `${inp.listLabels.paper}: `, italic: true },
        { text: inp.listLabels.paperRest },
      ],
      l2a: [
        { text: `${inp.listLabels.micro}: `, smallCaps: true },
        { text: inp.listLabels.microRest },
      ],
      l3a: [
        { text: `${inp.listLabels.leaf}: `, bold: true, color: 'accent' },
        { text: inp.listLabels.leafRest },
      ],
      l3b: [
        { text: `${inp.listLabels.cross}: `, bold: true },
        { text: inp.listLabels.crossRest },
      ],
      l1b: (transit) => [
        { text: `${inp.listLabels.chrono}: `, italic: true },
        { text: inp.listLabels.chronoRest(transit) },
      ],
      l0b: (loc) => [
        { text: `${inp.listLabels.custody}: `, bold: true },
        { text: inp.listLabels.custodyRest(loc) },
      ],
      l1c: (p, q) => [
        { text: `${inp.listLabels.dual}: `, italic: true },
        { text: inp.listLabels.dualRest(p, q) },
      ],
    },
    tableCopy: {
      caption: inp.tableLabels.caption,
      headers: inp.tableLabels.headers,
      nestedCaption: inp.tableLabels.nestedCaption,
      nestedHeaders: inp.tableLabels.nestedHeaders,
      primaryInspection: inp.tableLabels.primary,
      examinedPrefix: inp.tableLabels.examined,
      secondaryWitness: inp.tableLabels.witness,
      confirmedChainLines: [
        { text: inp.tableLabels.confirmedPrefix },
        { text: inp.tableLabels.chainLines, underline: true },
        { text: inp.tableLabels.confirmedSuffix },
      ],
      mergedSummary: inp.tableLabels.merged,
      onClock: inp.tableLabels.onClock,
    },
    quoteText: inp.quoteText,
    quoteAttribution: (roman, num) => `${inp.quoteAttrPrefix} ${roman}.${num}`,
    footnoteTemplates: {
      chapterAnchor: (r, d, l, t) => [{ text: inp.footnoteLabels.anchor(r, d, l, t) }],
      archivalRef: (st, b) => [{ text: inp.footnoteLabels.ref(st, b) }],
      typographicAudit: [{ text: inp.footnoteLabels.typo }],
      custodyEntry: (art) => [{ text: inp.footnoteLabels.custody(art) }],
      cartographicPrecision: [{ text: inp.footnoteLabels.carto }],
      teletypeNote: (st) => [{ text: inp.footnoteLabels.teletype(st) }],
      tableNote: (n) => [{ text: inp.footnoteLabels.table(n) }],
      listNote: [{ text: inp.footnoteLabels.list }],
      sceneVerification: (st, sc, f) => [{ text: inp.footnoteLabels.scene(st, sc, f) }],
      appendixAFootnote: [{ text: inp.footnoteLabels.appA }],
    },
    sceneSubheadings: inp.sceneSubheadings,
    chapters: inp.chapters,
    coreBeats: [
      (c) => {
        const [a0, a1, a2] = inp.proseTemplates.beat1a(c.protagonist, c.counterpart, c.location, c.transitDetail, c.artifact);
        const [b0, b1, b2, b3] = inp.proseTemplates.beat1b(c.protagonist, c.counterpart, c.stationCode);
        return [
          [
            { text: a0 },
            { text: c.transitDetail, italic: true },
            { text: a1 },
            ...(c.fnId ? [{ text: '', footnoteId: c.fnId }] : []),
            { text: a2 },
          ],
          [
            { text: b0 },
            { text: `${c.stationCode}-REF-${(c.beat + 1) * 17}`, mono: true },
            { text: b1 },
            { text: b2, strike: true },
            { text: b3 },
            { text: c.stationCode, bold: true },
            { text: '.' },
          ],
        ];
      },
      (c) => {
        const [a0, a1] = inp.proseTemplates.beat2a(c.protagonist, c.location);
        const [b0, b1] = inp.proseTemplates.beat2b(c.counterpart, c.location);
        return [
          [
            { text: a0 },
            { text: c.location, bold: true },
            { text: a1 },
            { text: '03:40 CET', mono: true },
            { text: '.' },
            ...(c.fnId ? [{ text: '', footnoteId: c.fnId }] : []),
          ],
          [
            { text: b0 },
            { text: c.location, bold: true },
            { text: b1 },
          ],
        ];
      },
      (c) => {
        const [b0, b1, b2] = inp.proseTemplates.beat3b(c.protagonist, c.counterpart);
        return [
          [
            { text: inp.proseTemplates.beat3a(c.protagonist, c.location, c.artifact) },
            ...(c.fnId ? [{ text: '', footnoteId: c.fnId }] : []),
          ],
          [
            { text: b0 },
            { text: '4,812.5 kHz', mono: true },
            { text: b1 },
            { text: '−14 dBm', mono: true },
            { text: b2 },
          ],
        ];
      },
      (c) => {
        const [a0, a1] = inp.proseTemplates.beat4a(c.counterpart);
        return [
          [
            { text: a0 },
            { text: '14', underline: true },
            { text: ', ' },
            { text: '27', underline: true },
            { text: ', ' },
            { text: '41', underline: true },
            { text: a1 },
            ...(c.fnId ? [{ text: '', footnoteId: c.fnId }] : []),
          ],
          [{ text: inp.proseTemplates.beat4b(c.protagonist, c.counterpart) }],
        ];
      },
    ],
    expansionParagraphs: [
      (c) => {
        const [p0, p1, p2] = inp.proseTemplates.exp1(c.protagonist, c.location, c.roman, c.sceneIdx, c.paraIdx, c.artifact, c.transitDetail);
        return [
          { text: p0 },
          { text: c.artifact, italic: true },
          { text: p1 },
          { text: c.transitDetail, bold: true },
          { text: p2 },
        ];
      },
      (c) => {
        const [p0, p1, p2, p3] = inp.proseTemplates.exp2(c.counterpart, c.sceneIdx, c.stationCode);
        return [
          { text: p0 },
          { text: p1, smallCaps: true },
          { text: p2 },
          { text: `${c.stationCode}-${(c.sceneIdx + 1) * 10 + c.paraIdx}`, mono: true },
          { text: p3 },
        ];
      },
      (c) => {
        const [p0, p1, p2] = inp.proseTemplates.exp3(c.protagonist, c.location);
        return [
          { text: p0 },
          { text: '48.20 kg', mono: true },
          { text: p1 },
          { text: '482.0 kg', strike: true },
          { text: ' ' },
          { text: '48.20 kg', bold: true },
          { text: p2 },
        ];
      },
      (c) => [{ text: inp.proseTemplates.exp4(c.counterpart, c.location) }],
      (c) => {
        const [p0, p1, p2] = inp.proseTemplates.exp5(c.protagonist, c.num * 10 + c.sceneIdx + c.paraIdx);
        return [
          { text: p0 },
          { text: '14.2 mm', mono: true },
          { text: p1 },
          { text: p2, italic: true },
        ];
      },
      (c) => {
        const [p0, p1] = inp.proseTemplates.exp6(c.counterpart, c.stationCode);
        return [
          { text: p0 },
          { text: c.stationCode, bold: true },
          { text: p1 },
        ];
      },
    ],
    plateCaptions: inp.plateCaptions,
  };
}

const FRENCH_PACK = buildCompactPack({
  code: 'fr',
  bcp47: 'fr-FR',
  direction: 'ltr',
  title: 'Le Grand Livre du Méridien',
  subtitle: 'Chronique cartographique de la Guerre froide & banc d’essai typographique multi-formats',
  series: 'Collection des Monographies d’Archives Northbridge · Tome I',
  imprint: 'Éditions d’Archives Northbridge, Zurich & Vienne',
  edition: 'Édition de référence multi-formats (RTF 1.9 / OOXML / ODF 1.3 / EPUB 3.0)',
  frontMatterLabel: 'Liminaire',
  frontMatterTitle: 'Note éditoriale & Chronologie',
  frontMatterSubheading: 'Cahier de vérification éditoriale et typographique',
  frontMatterIntro:
    'est un manuscrit d’essai littéraire de plus de 50 000 mots conçu pour éprouver les moteurs de conversion RTF, DOCX, ODT, HTML, Markdown, Texte brut et EPUB 3.0. Chaque chapitre allie rigueur chronologique, tableaux imbriqués, listes hiérarchiques à quatre niveaux, dépêches télex en chasse fixe, lettres manuscrites, photographies d’archives haute résolution et notes de bas de page bidirectionnelles.',
  frontMatterRosterCaption: 'Tableau 0.1 — Agents principaux, habitudes repérées et postes d’ouverture',
  rosterHeaders: ['Agent', 'Fonction éditoriale', 'Indice comportemental', 'Station initiale'],
  chapterWord: 'Chapitre',
  appendixALabel: 'Annexe A',
  appendixATitle: 'Chronologie maîtresse & Matrice de tableaux imbriqués',
  appendixASubheading: 'A.1 Matrice de contrainte des tableaux imbriqués et fusions de cellules',
  appendixAIntro:
    'Cette annexe rassemble les clés de chiffrement, les points de passage ferroviaires et les sous-tableaux imbriqués destinés à vérifier la fidélité des fusions horizontales et verticales lors de la conversion vers EPUB.',
  appendixATableCaption: 'Tableau A.1 — Matrice chronologique et cryptographique des douze stations',
  appendixATableHeaders: ['Station', 'Horodatage (CET)', 'Pièce principale & sous-audit', 'Somme de contrôle'],
  appendixBLabel: 'Annexe B',
  appendixBTitle: 'Typographie, paires de substitution Unicode & parité',
  appendixBSubheading: 'B.1 Banc de contrainte typographique et empilement de styles en ligne',
  figurePrefix: 'Planche',
  tablePrefix: 'Tableau',
  footnotesHeading: 'Notes du chapitre',
  contentsHeading: 'Sommaire',
  reportClassEven: 'TÉLEX D’ARCHIVES · DIFFUSION RESTREINTE',
  reportClassOdd: 'INTERCEPTION COURRIER · VÉRIFIÉE',
  reportLabels: { from: 'DE :   ', to: 'À :    ', subj: 'OBJ :  ', body: 'CORPS: ', redaction: 'CAVIARDAGE : ' },
  reportBodyTemplate: (t) =>
    `TRANSIT CONFIRMÉ (${t}). TROIS ÉPREUVES SUR CUIVRE COMPARÉES AU TIRAGE DE FONDERIE. DEUX ANOMALIES SIGNALÉES DANS LA COLONNE DE SONDE IV. CONSERVER L’ENVELOPPE SCELLÉE JUSQU’À RÉCONCILIATION.`,
  reportRedactionText: '[NOM D’EMPRUNT EFFACÉ SELON LE PROTOCOLE 7B]',
  letterSalutation: (n) => `Bien chère ${n},`,
  letterPara1Parts: [
    'Je vous écris à la main avant la fermeture du sac de courrier nocturne, car le bureau télégraphique conserve un double carbone de toute dépêche commerciale dépassant quarante mots. L’examen de ',
    ' confirme notre hypothèse la plus grave : une personne disposant des matrices originales a déplacé la légende méridienne avant la reliure de l’édition côtière.',
  ],
  letterPara2Parts: [
    'Gardez la seconde clé en laiton cousue dans la doublure de votre manteau et ne vous fiez à aucun horaire omettant l’arrêt douanier à la frontière. Je vous retrouverai au poste suivant inscrit dans ',
    ' dès la vérification de la dernière feuille d’épreuve.',
  ],
  letterSignoff: 'Avec la plus constante vigilance,',
  listTitlePrefix: 'Hiérarchie de vérification opérationnelle',
  listLabels: {
    audit: 'Audit d’archives principal',
    auditRest: (a) => `Vérifier l’intégrité matérielle de ${a} sous lumière rasante.`,
    paper: 'Examen du papier et du filigrane',
    paperRest: 'Confirmer le chiffon 115 g/m² à pontuseaux verticaux espacés de 26,5 mm.',
    micro: 'Contrôle micro-typographique',
    microRest: 'Vérifier les ligatures (ﬁ, ﬂ, ﬃ), l’approche et l’alignement des lettrines.',
    leaf: 'Feuille terminale niveau 4',
    leafRest: 'Consigner tout écart par paliers de ±0,05 pt ; écarter toute trame photographique.',
    cross: 'Contre-vérification niveau 4',
    crossRest: 'Contrôler le registre recto/verso et le placement extérieur des folios.',
    chrono: 'Audit de l’ancre chronologique',
    chronoRest: (t) => `Valider ${t} sur l’horloge maîtresse.`,
    custody: 'Protocole de remise de garde',
    custodyRest: (l) => `Consigner les identités actives et le poids scellé avant le départ de ${l}.`,
    dual: 'Double signature indélébile',
    dualRest: (p, q) => `${p} et ${q} contresignent les bordereaux en encre ferro-gallique.`,
  },
  tableLabels: {
    caption: (n, l, s) => `Tableau ${n}.1 — Réconciliation chronologique et azimutale à ${l} (${s})`,
    headers: ['Indice', 'Événement opérationnel & Lieu', 'Preuve matérielle & Sous-audit', 'Durée / Écart'],
    nestedCaption: 'Sous-tableau : Écarts angulaires',
    nestedHeaders: ['Axe', 'Delta (arcsec)'],
    primary: 'Inspection primaire — ',
    examined: (a) => `Examen de ${a} ; contrôle du sceau témoin.`,
    witness: 'Témoin secondaire — ',
    confirmedPrefix: 'Confirmé ',
    chainLines: 'l’espacement des pontuseaux',
    confirmedSuffix: ' et la densité d’encre sur la Feuille IV.',
    merged: 'Synthèse fusionnée du corridor : ',
    onClock: 'SYNCHRONE',
  },
  quoteText:
    '« Rien ne disparaît jamais d’un atelier d’imprimerie bien tenu. Même lorsqu’une galée est refondue au creuset, sa trace demeure lisible dans le registre d’encre du pressier et le poids des rames de papier chiffon. »',
  quoteAttrPrefix: '— Notes marginales attribuées au Dr Tomas Berek, Folio d’inventaire',
  footnoteLabels: {
    anchor: (r, d, l, t) => `Ancre chronologique du chapitre ${r} : ${d} · ${l}. Transit vérifié : ${t}.`,
    ref: (s, b) => `Renvoi d’archives (${s}/${String(b + 1).padStart(2, '0')}) : vérifié sur la Chronologie maîtresse Northbridge à ±2 minutes près.`,
    typo: 'Note typographique : corps sérif 11 pt, interlignage 1,42× et contrôle strict des veuves et orphelines.',
    custody: (a) => `Chaîne de garde : pièce enregistrée (${a}) sans altération depuis le volume précédent.`,
    carto: 'Précision cartographique : résidu de triangulation σ = 0,018″ sur trois repères fixes (voir Annexe A).',
    teletype: (s) => `Provenance télex (${s}) : transmis en code Baudot 5 moments ; style chasse fixe préservé.`,
    table: (n) => `Note d’audit du Tableau ${n}.1 : ancrée dans une cellule fusionnée pour tester l’extraction EPUB.`,
    list: 'Note de puces personnalisées : quatre glyphes Unicode distincts (◆, ◇, ❧, ▸) sur quatre niveaux.',
    scene: (s, sc, f) => `Vérification éditoriale (${s} · Scène ${sc}) : recoupée avec le Folio ${f}.`,
    appA: 'Note de l’Annexe A logée dans un tableau imbriqué : vérifiez le lien retour bidirectionnel dans votre liseuse.',
  },
  sceneSubheadings: [
    'Provenance d’archives & Expertise du papier',
    'Indicateur ferroviaire & Contrôle frontalier',
    'Audit des frappes de fonderie',
    'Fréquences chiffrées & Relais télégraphiques',
    'Passation de garde & Surveillance de corridor',
    'Notes marginales & Continuité comportementale',
    'Comparaison des épreuves en placard',
    'Dépêche nocturne & Journal de station',
    'Triangulation des relèvements côtiers',
    'Couture de reliure & Examen des filigranes',
    'Écart de poids de la valise diplomatique',
    'Bilan final de station avant départ',
  ],
  chapters: [
    { title: 'L’inventaire des cuivres sur la Ringstrasse', dateline: 'Mercredi 14 novembre 1962 · 07 h 15 CET', location: 'Vienne, Premier arrondissement', artifact: 'la plaque bathymétrique gravée de 1938 de la Haute-Adriatique', transitDetail: 'Rapide 412 au départ de Südbahnhof à 11 h 05 CET (4 h 35 vers Graz)', leadIn: 'Avant que le tramway', openingRest: 'matinal ne franchisse les rails givrés de la Ringstrasse, Henrik Lindholm ouvrit le meuble à cartes en cèdre et constata que le sceau de laiton du tiroir quatorze avait pivoté d’un quart de millimètre.' },
    { title: 'Les manifestes de l’embranchement de Graz', dateline: 'Mercredi 14 novembre 1962 · 15 h 40 CET', location: 'Graz, Dépôt de la vallée de la Mur', artifact: 'une lettre de voiture scellée portant deux tares contradictoires', transitDetail: 'Train de marchandises 88 via Spielfeld (arrêt douanier de 52 minutes)', leadIn: 'La pluie battait la', openingRest: 'verrière métallique du quai deux en rideaux serrés tandis que l’inspecteur Emil Varga posait le double carbone à côté d’un pied à coulisse en laiton et désignait sans un mot la colonne des kilogrammes.' },
    { title: 'Sondages au large du Molo Audace', dateline: 'Jeudi 15 novembre 1962 · 06 h 15 CET', location: 'Trieste, Zone du port franc', artifact: 'l’almanach des marées évidé et relié en bougran ardoise', transitDetail: 'Caboteur San Marco accostant au poste 4 à 06 h 00 CET ; douane 25 minutes', leadIn: 'La brume salée glissait', openingRest: 'entre les bollards de pierre du Molo Audace lorsque Marta Kováč compta quatre coups longs de la vedette des douanes, confirmant le retard exact de dix-huit minutes.' },
    { title: 'La substitution photographique de Venise', dateline: 'Jeudi 15 novembre 1962 · 19 h 30 CET', location: 'Venise, Atelier de reliure du Dorsoduro', artifact: 'un tirage au bromure rogné trois points plus étroit que son onglet de toile', transitDetail: 'Rapido direct 19 de Trieste Centrale à Venezia Santa Lucia (2 h 08)', leadIn: 'Sous la lampe inactinique', openingRest: 'ambrée de l’atelier du Dorsoduro, le Dr Tomas Berek inclina les deux feuillets à quinze degrés jusqu’à ce que les vergures du papier chiffon dénoncent le tirage photographique.' },
    { title: 'Train-couchettes à travers le Gothard', dateline: 'Vendredi 16 novembre 1962 · 02 h 10 CET', location: 'Corridor ferroviaire Chiasso–Airolo', artifact: 'un reçu de wagon-restaurant perforé de quatre chiffres de zone', transitDetail: 'Express de nuit du Gothard (Milan–Zurich), traversée du tunnel en 14 minutes', leadIn: 'À l’arrêt douanier suisse', openingRest: 'de Chiasso, Henrik Lindholm garda la main gauche posée à plat sur le fermoir de laiton de sa valise, geste silencieux qui traduisait son décompte exact des pas dans le couloir.' },
    { title: 'Le registre des coffres de la Bahnhofstrasse', dateline: 'Vendredi 16 novembre 1962 · 09 h 05 CET', location: 'Zurich, Annexe des coffres n° 3', artifact: 'le registre à double clé couvrant octobre et novembre 1962', transitDetail: 'Arrivée Zurich HB à 08 h 20 CET ; trajet à pied de 18 minutes', leadIn: 'L’annexe des coffres sentait', openingRest: 'les copeaux de cèdre sec et l’huile minérale lorsque Nadine Orell ouvrit le folio quatre-vingt-quatorze pour examiner une signature portée trente-six heures trop tôt.' },
    { title: 'Fréquences télégraphiques sur Berne', dateline: 'Samedi 17 novembre 1962 · 14 h 20 CET', location: 'Berne, Central télégraphique fédéral', artifact: 'une bande Baudot perforée à cinq canaux raccordée au cadre 118', transitDetail: 'Intercity Zurich–Berne (1 h 28) ; tramway 9 vers Helvetiaplatz', leadIn: 'Dans la cabine acoustique', openingRest: 'du central fédéral, Marta Kováč engagea le ruban ivoire dans le lecteur manuel et nota la seconde exacte où la porteuse descendit de six kilocycles.' },
    { title: 'Alliage typographique à la fonderie de Bâle', dateline: 'Dimanche 18 novembre 1962 · 10 h 45 CET', location: 'Bâle, Quartier des presses du Petit-Bâle', artifact: 'une épreuve tirée de matrices Garamond corps 11 dépareillées', transitDetail: 'Express CFF Berne–Bâle (1 h 12) ; bac du Rhin 6 minutes', leadIn: 'Le plomb antimonié refroidissait', openingRest: 'en lingots d’argent étroits le long du banc de fonte tandis que le Dr Tomas Berek observait à la loupe la boucle du g italique forgée à Leipzig.' },
    { title: 'La valise diplomatique à Genève', dateline: 'Lundi 19 novembre 1962 · 08 h 30 CET', location: 'Genève, Quai du Mont-Blanc', artifact: 'un sac postal en toile dont le plomb portait une marque inversée', transitDetail: 'Train direct Bâle–Genève via Bienne (2 h 54)', leadIn: 'La brume montait du', openingRest: 'lac Léman en rubans translucides tandis que Nadine Orell comparait le scellé en plomb du courrier de Vienne à l’empreinte officielle enregistrée onze mois plus tôt.' },
    { title: 'Lacets alpins au-dessus d’Innsbruck', dateline: 'Lundi 19 novembre 1962 · 21 h 15 CET', location: 'Innsbruck, Approche du Brenner', artifact: 'une carte de courbes entoilée entaillée le long de l’isobare 1 400 m', transitDetail: 'Arlberg-Express Zurich–Innsbruck (3 h 55) ; contrôle chaînes 18 minutes', leadIn: 'La neige s’accumulait sur', openingRest: 'les isolateurs téléphoniques au-dessus du Brenner tandis qu’Henrik Lindholm vérifiait le compteur kilométrique face à son indicateur de poche.' },
    { title: 'Audit des quais de Prague', dateline: 'Mardi 20 novembre 1962 · 13 h 50 CET', location: 'Prague, Annexe d’archives de la Vltava', artifact: 'la troisième colonne manquante du registre de triangulation du Danube', transitDetail: 'Correspondance Salzbourg–Linz–České Budějovice (6 h 40 avec contrôle frontalier)', leadIn: 'Les péniches repoussaient les', openingRest: 'glaçons gris sous les piles de pierre de la Vltava lorsque Marta Kováč superposa le calque translucide au registre municipal des crues.' },
    { title: 'Réconciliation sur la ligne de secteur à Berlin', dateline: 'Mercredi 21 novembre 1962 · 22 h 50 CET', location: 'Berlin, Poste de contrôle Charlie', artifact: 'le folio maître réunissant cuivre, épreuve et journal de chiffrement', transitDetail: 'Courrier de nuit Prague–Dresde–Berlin (7 h 15 ; deux contrôles de transit)', leadIn: 'Les lampes à arc', openingRest: 'découpaient une géométrie nette sur les pavés humides du poste de secteur alors qu’Henrik Lindholm refermait le registre en bougran sur une chronologie désormais sans faille.' },
  ],
  proseTemplates: {
    beat1a: (p, q, loc, _tr, art) => [
      `${p} déploya le calque topographique sur la table en chêne de ${loc}, lestant ses angles de quatre plombs de laiton afin que l’humidité ne courbe pas la toile. Chaque coche au crayon dans la marge occidentale répondait à une arrivée ferroviaire ou maritime consignée dans `,
      `, sans aucune heure laissée hors budget entre les postes frontières.`,
      ` Face à la table, ${q} compara l’échelle méridienne gravée avec ${art}, relevant qu’un déplacement volontaire de quatre secondes d’arc décalait les sondes de mouillage de plus de quatre-vingt-dix mètres.`,
    ],
    beat1b: (p, q, _st) => [
      `« Un adversaire qui remplace une carte entière éveille immédiatement le soupçon », murmura ${q} en tapotant le folio recto du plat d’un plioir en os. « Il est bien plus discret de conserver la typographie et d’altérer une seule colonne de sonde. » ${p} consigna l’écart sous la cote `,
      `, classa l’hypothèse précédente comme `,
      `bruit de corridor non vérifié`,
      ` et inscrivit le relevé barométrique confirmé de la station `,
    ],
    beat2a: (p, loc) => [
      `Le registre ne concédait rien à l’intuition ni à la rumeur ; chaque déduction devait s’appuyer sur une trace physique vérifiée. Dans le tiroir inférieur de `,
      ` reposaient trois récépissés timbrés et une bande de pelure indiquant le compte exact des tirages. Lorsque ${p} compara ce décompte au cahier de presse, deux épreuves inexpliquées apparurent avant `,
    ],
    beat2b: (q, _loc) => [
      `À l’issue de l’audit de reliure, ${q} vérifia la matrice des connaissances régissant l’accès aux fréquences révisées. Seuls deux commis à `,
      ` détenaient la clé du tiroir chiffré, prouvant que la modification émanait directement du bureau régional des presses.`,
    ],
    beat3a: (p, loc, art) =>
      `Derrière les hautes fenêtres de ${loc}, le crépuscule couvrait les corniches de pierre. ${p} rangea la loupe pliante en laiton, deux bâtons de cire vierges et ${art} dans la sacoche en toile cirée en vérifiant chaque pièce sur l’inventaire de passation.`,
    beat3b: (p, q) => [
      `Avant de quitter la salle, ${p} rédigea un bordereau concis en capitales de machine et le glissa sous la garde de l’indicateur ferroviaire. Si ${q} atteignait le central avant l’aube, la note confirmerait le verrouillage de l’émetteur secondaire sur `,
      ` avec un plafond d’atténuation fixé à `,
      `, rendant caduc tout laissez-passer dépourvu de double signature.`,
    ],
    beat4a: (q) => [
      `Lors de la seconde lecture des archives de correspondance, ${q} remarqua une habitude singulière du commis : à chaque passage d’une frontière alpine, le scribe remplaçait les chiffres romains par des chiffres arabes soulignés (`,
      `) et ajoutait un trait pointillé sous le cachet des douanes, signature comportementale déjà observée au port de Trieste.`,
    ],
    beat4b: (p, q) =>
      `« Observez l’espacement autour du tiret cadratin », fit remarquer ${p} en glissant la loupe vers ${q}. « Dans les éditions authentiques de Vienne, le compositeur règle des espaces fines constantes, tandis que les feuilles contrefaites introduisent des blancs irréguliers qui trahissent la composition mécanique. »`,
    exp1: (p, loc, roman, s, idx, _art, _tr) => [
      `Au cours de la vérification ${roman}.${s + 1}.${idx + 1}, ${p} régla le compas à vernier sur exactement quatorze millimètres et parcourut les courbes côtières archivées à ${loc}. Une hachure méridienne sur trois portait une fine bavure de double frappe, preuve qu’un graveur pressé avait creusé le cuivre sans recuire la planche. Près de la loupe reposait `,
      `, dont la bordure conservait encore la trace graphite de l’archiviste. En recoupant le bon d’encre avec le registre douanier de `,
      `, il apparut qu’une fenêtre de quatre-vingt-dix minutes seulement permettait d’humecter, tirer et sécher cette épreuve clandestine.`,
    ],
    exp2: (q, s, _st) => [
      `${q} se pencha sous l’abat-jour vert pour contrôler la colonne ${s + 2} du registre de station. Contrairement aux impressions commerciales des kiosques portuaires, ce spécimen imitait avec soin le `,
      `corps elzévirien de 11 points`,
      `, les marges en miroir et les filets maigres des notes de marée. Pourtant, l’œil exercé reconnaissait la fraude : l’esperluette italique s’inclinait de deux degrés supplémentaires, comme le nota ${q} sous la référence `,
      ` avant de refermer le cahier de fonderie.`,
    ],
    exp3: (p, loc) => [
      `Sous les arcades de pierre de ${loc}, la circulation du soir s’espaçait jusqu’au passage isolé d’un tramway municipal. Dans la salle de lecture silencieuse, la discipline éditoriale demeurait inflexible : nul ne pouvait agir sur un fait qui n’avait pas été établi par une pièce ou une dépêche authentifiée. ${p} attendit donc le troisième feuillet carbone avant de trancher : une virgule grattée avait transformé `,
      ` en `,
      `, dissimulant la masse exacte de deux plaques de cuivre emballées parmi des almanachs communaux.`,
    ],
    exp4: (q, loc) =>
      `Sur l’ensemble du corridor d’Europe centrale, l’hiver compliquait chaque correspondance sans autoriser le moindre écart d’arithmétique horaire. Un courrier quittant ${loc} par l’express du matin devait toujours compter le contrôle des passeports, l’attelage de la locomotive et quarante minutes de dédouanement. ${q} reporta chaque tronçon sur papier réglé afin que les chapitres parallèles s’accordent au quart d’heure près sur une horloge unique.`,
    exp5: (p, folio) => [
      `Dans la marge du folio ${folio}, ${p} releva une marque minuscule — une étoile de boussole à huit pointes encadrant un losange noir — imprimée à l’encre indigo au-delà du filet de gouttière. Refusant d’y voir un simple fleuron, il mesura son diamètre exact (`,
      `), nota l’entaille infime sur le rayon nord-est et consigna l’indice dans le `,
      `Registre des pièces de continuité.`,
    ],
    exp6: (q, _st) => [
      `À vingt minutes passées l’heure, le téléscripteur de l’alcôve crépita en déroulant une bande chamois dans le bac en bois. ${q} détacha le ruban sur la lame de laiton et traduisit les groupes de cinq chiffres à l’aide du tableau de transposition attribué à la station `,
      `. La dépêche confirmait que le bureau adverse avait vidé la boîte morte six heures plus tôt pour obtenir les sondages authentiques de Trieste avant la clôture de l’horaire hivernal.`,
    ],
  },
  plateCaptions: {
    'plate-01': { title: 'Planche I — Archives cartographiques de la Ringstrasse, Vienne', caption: 'Photographie d’archives haute résolution des tiroirs à cartes en cèdre, compas en laiton et plaque de l’Adriatique de 1938.' },
    'plate-02': { title: 'Planche II — Brume matinale sur le Molo Audace, Trieste', caption: 'Tirage argentique monochrome à fort contraste des bollards du port de Trieste et du caboteur côtier dans la brume.' },
    'plate-03': { title: 'Planche III — Matrices en plomb de la fonderie de Bâle', caption: 'Macrophotographie documentaire 4:3 de caractères mobiles en plomb antimonié, micromètre en laiton et poinçon gravé.' },
    'plate-04': { title: 'Planche IV — Express de nuit du Gothard sous la brume alpine', caption: 'Photographie ferroviaire nocturne sous la halle métallique rivetée du col du Gothard pour tester les ombres profondes.' },
    'plate-05': { title: 'Planche V — Registre en bougran, loupe en laiton & sceau de cire', caption: 'Nature morte d’archives carrée 1:1 du registre relié en toile ardoise, de la loupe pliante et du cachet carmin.' },
  },
});

const GERMAN_PACK = buildCompactPack({
  code: 'de',
  bcp47: 'de-DE',
  direction: 'ltr',
  title: 'Das Meridian-Hauptbuch',
  subtitle: 'Eine kartographische Chronik des Kalten Krieges & Typografie-Prüfband',
  series: 'Northbridge Archiv-Monographien · Band I',
  imprint: 'Northbridge Archivverlag, Zürich & Wien',
  edition: 'Prüf-Referenzausgabe (RTF 1.9 / OOXML / ODF 1.3 / EPUB 3.0)',
  frontMatterLabel: 'Titelei',
  frontMatterTitle: 'Redaktionsbericht & Chronologie',
  frontMatterSubheading: 'Redaktioneller und typografischer Prüfbericht',
  frontMatterIntro:
    'ist ein literarisches Prüfmanuskript mit über 100.000 Wörtern zur strengen Validierung von RTF-, DOCX-, ODT-, HTML-, Markdown-, Klartext- und EPUB-3.0-Konvertern. Jedes Kapitel verbindet lückenlose Zeitlogik mit verschachtelten Tabellen, vierstufigen Unicode-Listen, Fernschreiben in Festbreitenschrift, Briefen, hochauflösenden Archivfotografien und bidirektionalen Fußnoten.',
  frontMatterRosterCaption: 'Tabelle 0.1 — Hauptakteure, Verhaltensmerkmale und Ausgangsstationen',
  rosterHeaders: ['Akteur', 'Redaktionelle Rolle', 'Beobachtete Gewohnheit', 'Anfangsstation'],
  chapterWord: 'Kapitel',
  appendixALabel: 'Anhang A',
  appendixATitle: 'Gesamtchronologie & Verschachtelte Tabellenmatrix',
  appendixASubheading: 'A.1 Belastungsmatrix für verschachtelte Tabellen und Zellverbünde',
  appendixAIntro:
    'Dieser Anhang bündelt die Chiffrierschlüssel, Grenzbahnhöfe und Untertabellen, mit denen geprüft wird, ob Konverter Spalten- und Zeilenverbindungen, wiederholte Kopfzeilen und verschachtelte Tabellen fehlerfrei in EPUB übertragen.',
  appendixATableCaption: 'Tabelle A.1 — Chronologische und kryptografische Gesamtmatrix der zwölf Stationen',
  appendixATableHeaders: ['Station', 'Zeitstempel (MEZ)', 'Primärbeleg & Unterprüfung', 'Prüfsumme'],
  appendixBLabel: 'Anhang B',
  appendixBTitle: 'Typografie, Unicode-Ersatzzeichen & Paritätsprüfung',
  appendixBSubheading: 'B.1 Prüfbank für Inline-Auszeichnungen und Mehrschriften-Satz',
  figurePrefix: 'Tafel',
  tablePrefix: 'Tabelle',
  footnotesHeading: 'Kapitelfußnoten',
  contentsHeading: 'Inhaltsverzeichnis',
  reportClassEven: 'ARCHIV-FERNSCHREIBEN · VERTRAULICH',
  reportClassOdd: 'KURIER-ABSCHRIFT · GEPRÜFT',
  reportLabels: { from: 'VON:   ', to: 'AN:    ', subj: 'BETR.: ', body: 'TEXT:  ', redaction: 'SCHWÄRZUNG: ' },
  reportBodyTemplate: (t) =>
    `TRANSIT BESTÄTIGT (${t}). DREI KUPFERSTICHABZÜGE MIT DEM GIESSEREI-PROBEDRUCK ABGEGLICHEN. ZWEI ABWEICHUNGEN IN LOTUNGSSPALTE IV VERMERKT. VERSIEGELTEN UMSCHLAG BIS ZUR KLÄRUNG VERWAHREN.`,
  reportRedactionText: '[DECKNAME GEMÄSS PROTOKOLL 7B GETILGT]',
  letterSalutation: (n) => `Liebe(r) ${n},`,
  letterPara1Parts: [
    'Ich schreibe von Hand, bevor der Nachtkurier den Postsack verschließt, da das Telegrafenamt von jeder kommerziellen Depesche über vierzig Wörter einen Durchschlag aufbewahrt. Die Prüfung von ',
    ' bestätigte unseren schwersten Verdacht: Jemand mit Zugang zu den Originalmatrizen hat die Meridianlegende vor dem Binden der Küstenausgabe verändert.',
  ],
  letterPara2Parts: [
    'Bewahren Sie den zweiten Messingschlüssel im Mantelfutter auf und trauen Sie keinem Fahrplan ohne Zollaufenthalt an der Grenze. Wir treffen uns an der nächsten Station im ',
    ', sobald der letzte Korrekturabzug abgeglichen ist.',
  ],
  letterSignoff: 'Mit größter Umsicht,',
  listTitlePrefix: 'Operative Prüfhierarchie',
  listLabels: {
    audit: 'Primäre Archivprüfung',
    auditRest: (a) => `Physische Unversehrtheit von ${a} im Streiflicht prüfen.`,
    paper: 'Papier- und Wasserzeichenkontrolle',
    paperRest: '115 g/m² Hadernpapier mit 26,5 mm Steglinienabstand bestätigen.',
    micro: 'Mikrotypografie-Prüfung',
    microRest: 'Ligaturen (ﬁ, ﬂ, ﬃ), Unterschneidungen und Initial-Grundlinien prüfen.',
    leaf: 'Ebene-4-Prüfpunkt',
    leafRest: 'Abweichungen in ±0,05-pt-Schritten erfassen; Rasterpunkte sofort aussondern.',
    cross: 'Ebene-4-Gegenprobe',
    crossRest: 'Registerhaltigkeit von Vorder- und Rückseite sowie Kolumnentitel prüfen.',
    chrono: 'Zeitanker-Abgleich',
    chronoRest: (t) => `${t} gegen den Hauptfahrplan prüfen.`,
    custody: 'Übergabeprotokoll',
    custodyRest: (l) => `Aktive Decknamen, Zustand und Siegelgewicht vor Abreise aus ${l} erfassen.`,
    dual: 'Doppelte Gegenzeichnung',
    dualRest: (p, q) => `${p} und ${q} zeichnen beide Durchschläge mit dokumentenechter Tinte ab.`,
  },
  tableLabels: {
    caption: (n, l, s) => `Tabelle ${n}.1 — Zeit-, Transit- und Peilungsabgleich ${l} (${s})`,
    headers: ['Index', 'Ereignis & Standort', 'Prüfbeleg & Untertabelle', 'Dauer / Abweichung'],
    nestedCaption: 'Untertabelle: Feinpeilung',
    nestedHeaders: ['Achse', 'Delta (Bogensek.)'],
    primary: 'Erstprüfung — ',
    examined: (a) => `${a} untersucht; Zeugensiegel bestätigt.`,
    witness: 'Zweitzeuge — ',
    confirmedPrefix: 'Bestätigte ',
    chainLines: 'Steglinienabstände',
    confirmedSuffix: ' und Farbdichte gegen Gießereiblatt IV.',
    merged: 'Verbundene Korridor-Zusammenfassung: ',
    onClock: 'IM TAKT',
  },
  quoteText:
    '„In einer ordentlich geführten Druckerei verschwindet nichts spurlos. Selbst wenn ein Satz wieder eingeschmolzen wird, bleibt sein Abdruck im Farbverbrauchsbuch des Druckers und im Gewicht der Hadernpapier-Riese lesbar.“',
  quoteAttrPrefix: '— Randnotiz von Dr. Tomas Berek, Bestandsfolio',
  footnoteLabels: {
    anchor: (r, d, l, t) => `Zeitanker Kapitel ${r}: ${d} · ${l}. Geprüfter Transit: ${t}.`,
    ref: (s, b) => `Archivverweis (${s}/${String(b + 1).padStart(2, '0')}): mit der Northbridge-Hauptchronologie auf ±2 Minuten abgeglichen.`,
    typo: 'Satzvermerk: 11-pt-Antiqua, 1,42-facher Zeilenabstand und strenger Hurenkind-/Schusterjungen-Schutz.',
    custody: (a) => `Verwahrungskette: Stück erfasst (${a}), Zustand seit letzter Übergabe unverändert.`,
    carto: 'Kartografie-Hinweis: Triangulationsrest σ = 0,018″ über drei Festpunkte (siehe Anhang A).',
    teletype: (s) => `Fernschreib-Herkunft (${s}): 5-Kanal-Baudot-Streifen; Festbreitensatz erhalten.`,
    table: (n) => `Prüfnotiz Tabelle ${n}.1: in verbundener Tabellenzelle verankert.`,
    list: 'Listenvermerk: vier eigenständige Unicode-Aufzählungszeichen (◆, ◇, ❧, ▸).',
    scene: (s, sc, f) => `Redaktionsprüfung (${s} · Szene ${sc}): abgeglichen mit Folio ${f}.`,
    appA: 'Anhang-A-Fußnote in einer verschachtelten Tabelle: bidirektionalen Rücksprung im EPUB-Reader prüfen.',
  },
  sceneSubheadings: [
    'Archivprovenienz & Papierforensik',
    'Fahrplanabgleich & Grenzkontrolle',
    'Prüfung der Gießereimatrizen',
    'Chiffrierfrequenz & Relaiskontrolle',
    'Übergabeprotokoll & Beobachtung',
    'Marginalien & Verhaltenskontinuität',
    'Fahnenabzug-Vergleich in der Druckerei',
    'Nachtdepesche & Stationsbuch',
    'Kartografische Peilungs-Triangulation',
    'Fadenheftung & Wasserzeichenprüfung',
    'Gewichtsabweichung im Kuriergepäck',
    'Abschlussbilanz vor der Abreise',
  ],
  chapters: [
    { title: 'Das Kupferplatten-Inventar an der Ringstraße', dateline: 'Mittwoch, 14. November 1962 · 07:15 MEZ', location: 'Wien, Innere Stadt', artifact: 'die gravierte 1938er Tiefenkarte der oberen Adria', transitDetail: 'Schnellzug 412 ab Südbahnhof 11:05 MEZ (4 Std. 35 Min. nach Graz)', leadIn: 'Bevor die morgendliche', openingRest: 'Straßenbahn über die bereiften Schienen der Ringstraße rollte, schloss Henrik Lindholm den Zedernholz-Kartenschrank auf und stellte fest, dass das Messingsiegel an Schublade vierzehn um einen Viertelmillimeter verdreht worden war.' },
    { title: 'Frachtlisten am Grazer Anschlussgleis', dateline: 'Mittwoch, 14. November 1962 · 15:40 MEZ', location: 'Graz, Güterbahnhof Murtal', artifact: 'ein versiegelter Frachtbrief mit zwei widersprüchlichen Taragewichten', transitDetail: 'Nachtgüterzug 88 südwärts über Grenzbahnhof Spielfeld (52 Min. Zollhalt)', leadIn: 'Regen prasselte gegen', openingRest: 'das eiserne Bahnsteigdach von Gleis zwei, während Inspektor Emil Varga den Durchschlag neben eine Messing-Schieblehre legte und wortlos auf die korrigierte Kilogrammspalte deutete.' },
    { title: 'Lotungen vor dem Molo Audace', dateline: 'Donnerstag, 15. November 1962 · 06:15 MEZ', location: 'Triest, Freihafensektor', artifact: 'der ausgehöhlte Gezeiten-Almanach in schieferblauem Buckram', transitDetail: 'Küstendampfer San Marco an Liegeplatz 4 um 06:00 MEZ; Zollkontrolle 25 Min.', leadIn: 'Salznebel zog über', openingRest: 'die steinernen Poller des Molo Audace, während Marta Kováč vier lange Pfeifsignale der Zollbarkasse zählte und die exakte achtzehnminütige Verzögerung bestätigte.' },
    { title: 'Die Fotokopie-Fälschung in Venedig', dateline: 'Donnerstag, 15. November 1962 · 19:30 MEZ', location: 'Venedig, Buchbinderei Dorsoduro', artifact: 'ein Bromsilber-Kontaktabzug, drei Punkt schmaler beschnitten als der Leinenfalz', transitDetail: 'Rapido 19 direkt von Triest nach Venezia Santa Lucia (2 Std. 08 Min.)', leadIn: 'Unter dem bernsteinfarbenen', openingRest: 'Dunkelkammerlicht im Dorsoduro hielt Dr. Tomas Berek beide Blätter in fünfzehn Grad Streiflicht, bis die feinen Steglinien des Hadernpapiers den fotografierten Bogen verrieten.' },
    { title: 'Nachtschlafwagen durch den Gotthard', dateline: 'Freitag, 16. November 1962 · 02:10 MEZ', location: 'Bahnkorridor Chiasso–Airolo', artifact: 'eine gelochte Speisewagenquittung mit vier Tarifzonen-Ziffern', transitDetail: 'Gotthard-Nachtexpress (Mailand–Zürich), 15-km-Tunneldurchfahrt 14 Min.', leadIn: 'Beim Schweizer Zollhalt', openingRest: 'in Chiasso ließ Henrik Lindholm seine linke Hand flach auf dem Messingverschluss des Koffers ruhen — jenes ruhige Merkmal, an dem Kollegen erkannten, dass er Schritte im dunklen Gang zählte.' },
    { title: 'Das Schließfachbuch der Bahnhofstraße', dateline: 'Freitag, 16. November 1962 · 09:05 MEZ', location: 'Zürich, Tresoranbau Drei', artifact: 'das Zweischlüssel-Kontrollbuch für Oktober und November 1962', transitDetail: 'Ankunft Zürich HB 08:20 MEZ; Fußweg über Bahnhofstraße 18 Min.', leadIn: 'Tresoranbau Drei roch', openingRest: 'nach trockenen Zedernspänen und Mineralöl, als Nadine Orell das Foliobuch auf Seite vierundneunzig aufschlug und eine Unterschrift prüfte, die sechsunddreißig Stunden vor der Einreise datierte.' },
    { title: 'Telegrafenfrequenzen über Bern', dateline: 'Samstag, 17. November 1962 · 14:20 MEZ', location: 'Bern, Eidgenössische Telegrafenzentrale', artifact: 'ein fünfkanaliger Baudot-Lochstreifen mit Klebestelle bei Bild 118', transitDetail: 'Intercity Zürich–Bern (1 Std. 28 Min.); Tramlinie 9 zum Helvetiaplatz', leadIn: 'In der Schallkabine', openingRest: 'der Bundeszentrale führte Marta Kováč den elfenbeinfarbenen Papierstreifen durch den Handabtaster und markierte die Sekunde des sechs-Kilohertz-Frequenzsprungs.' },
    { title: 'Letternmetall in der Basler Gießerei', dateline: 'Sonntag, 18. November 1962 · 10:45 MEZ', location: 'Basel, Druckereiviertel Kleinbasel', artifact: 'ein Fahnenabzug aus gemischten 11-Punkt-Garamond-Matrizen', transitDetail: 'SBB-Schnellzug Bern–Basel (1 Std. 12 Min.); Rheinfähre 6 Min.', leadIn: 'Blei-Antimon kühlte in', openingRest: 'schmalen silbernen Barren entlang der Gießbank ab, während Dr. Tomas Berek unter der Lupe das kursive kleine g der gefälschten Tiefentabelle einer Leipziger Matrize zuordnete.' },
    { title: 'Die Kurierpost in Genf', dateline: 'Montag, 19. November 1962 · 08:30 MEZ', location: 'Genf, Quai du Mont-Blanc', artifact: 'ein Postsack aus Segeltuch mit spiegelverkehrtem Bleisiegel', transitDetail: 'Direktzug Basel–Genf über Biel/Bienne (2 Std. 54 Min.)', leadIn: 'Nebel stieg vom', openingRest: 'Genfersee in ruhigen Bändern auf, als Nadine Orell die Bleiplombe der Wiener Kuriertasche mit dem amtlichen Stempelabdruck aus dem Vorjahresregister verglich.' },
    { title: 'Serpentinen oberhalb von Innsbruck', dateline: 'Montag, 19. November 1962 · 21:15 MEZ', location: 'Innsbruck, Brennerauffahrt', artifact: 'eine auf Leinen gezogene Höhenkarte mit Kerbe an der 1.400-Meter-Linie', transitDetail: 'Arlberg-Express Zürich–Innsbruck (3 Std. 55 Min.); Schneekettenkontrolle 18 Min.', leadIn: 'Schnee sammelte sich', openingRest: 'auf den Telefonisolatoren über der Brennerauffahrt, während Henrik Lindholm den Kilometerstand gegen seinen Taschenfahrplan rechnete.' },
    { title: 'Revision am Prager Moldauufer', dateline: 'Dienstag, 20. November 1962 · 13:50 MEZ', location: 'Prag, Archivnebenstelle an der Moldau', artifact: 'die fehlende dritte Spalte des Donau-Triangulationsbuches', transitDetail: 'Bahnverbindung Salzburg–Linz–Budweis (6 Std. 40 Min. inkl. Passkontrolle)', leadIn: 'Flusskähne schoben graue', openingRest: 'Eisschollen an den Steinpfeilern der Moldau vorbei, als Marta Kováč das transparente Pauspapier über das Hochwasserregister legte und drei fehlende Messpunkte in eine Linie sprangen.' },
    { title: 'Abgleich an der Berliner Sektorengrenze', dateline: 'Mittwoch, 21. November 1962 · 22:50 MEZ', location: 'Berlin, Sektorenübergang Charlie', artifact: 'das abgeglichene Hauptfolio aus Kupferplatte, Abzug und Chiffrebuch', transitDetail: 'Nachtkurier Prag–Dresden–Berlin (7 Std. 15 Min.; zwei Transitkontrollen)', leadIn: 'Bogenlampen warfen scharfe', openingRest: 'Geometrie auf das nasse Pflaster des Übergangs, als Henrik Lindholm das Buckrambuch schloss — in dem Wissen, dass jede Peilung und jedes Zeitfenster nun einer einzigen Uhr gehorchten.' },
  ],
  proseTemplates: {
    beat1a: (p, q, loc, _tr, art) => [
      `${p} breitete das transparente Messblatt auf dem Eichentisch in ${loc} aus und beschwerte die Ecken mit vier zylindrischen Messinggewichten, damit die feuchte Luft den Leinenrücken nicht wellte. Jede Bleistiftmarke am linken Rand entsprach einer belegten Zug- oder Schiffsankunft aus `,
      `, ohne eine einzige ungeklärte Stunde zwischen den Grenzposten.`,
      ` Gegenüber verglich ${q} die gravierte Meridianskala mit ${art} und zeigte, dass schon vier Bogensekunden Versatz die Ankerlotungen um mehr als neunzig Meter verschoben.`,
    ],
    beat1b: (p, q, _st) => [
      `„Wer eine ganze Karte austauscht, weckt sofort Verdacht“, sagte ${q} leise und klopfte mit dem Falzbein auf die rechte Blattzahl. „Viel sauberer ist es, die Typografie beizubehalten und nur eine Lotungsspalte zu manipulieren.“ ${p} trug den Befund unter Kennziffer `,
      ` ein, strich die frühere Annahme als `,
      `unbestätigtes Korridorrauschen`,
      ` und übernahm den bestätigten Barometerwert von Station `,
    ],
    beat2a: (p, loc) => [
      `Kein Eintrag stützte sich auf bloße Vermutung; jede Schlussfolgerung musste sich durch greifbare Spuren auf dem Papier bewähren. In der unteren Schublade in `,
      ` lagen drei abgestempelte Quittungen und ein Durchschlag der Druckauflagen. Beim Abgleich durch ${p} zeigten sich zwei unverbuchte Abzüge vor `,
    ],
    beat2b: (q, _loc) => [
      `Nach der Buchbindereiprüfung kontrollierte ${q} die Wissensmatrix für den revidierten Frequenzplan. Nur zwei Beamte in `,
      ` besaßen Schlüssel zur Chiffrierschublade — ein Beweis dafür, dass die Änderung direkt aus der regionalen Druckstelle stammte.`,
    ],
    beat3a: (p, loc, art) =>
      `Vor den Archivfenstern von ${loc} legte sich die Dämmerung über die Steingesimse. ${p} verstaute die Messinglupe, zwei unbenutzte Siegellackstangen und ${art} in der Wachstuchmappe und hakte jeden Posten im Übergabeprotokoll ab.`,
    beat3b: (p, q) => [
      `Vor der Abreise verfasste ${p} einen knappen Bestätigungszettel in Schreibmaschinen-Großbuchstaben und schob ihn hinter den Buchrücken des Kursbuches. Sollte ${q} die Zentrale vor Sonnenaufgang erreichen, bestätigte der Beleg die Bindung des Hilfssenders auf `,
      ` bei einer Dämpfungsgrenze von `,
      ` sowie die zwingende Zweitunterschrift an jedem Grenzübergang.`,
    ],
    beat4a: (q) => [
      `Beim zweiten Durchgang entdeckte ${q} eine feine Eigenheit in den Randvermerken: Sobald eine Sendung eine Alpenbahn-Grenze überquerte, wechselte der Schreiber von römischen zu unterstrichenen arabischen Ziffern (`,
      `) und setzte eine punktierte Linie unter den Zollstempel — derselbe Fingerabdruck wie im Triester Hafenbuch.`,
    ],
    beat4b: (p, q) =>
      `„Beachten Sie den Weißraum um den Gedankenstrich“, bemerkte ${p} und schob die Lupe zu ${q} hinüber. „In den echten Wiener Drucken hält der Setzer präzise Achtelgeviert-Abstände ein, während die gefälschten Bögen ungleichmäßige Wortzwischenräume zeigen.“`,
    exp1: (p, loc, roman, s, idx, _art, _tr) => [
      `Im Prüfdurchlauf ${roman}.${s + 1}.${idx + 1} stellte ${p} den Stechzirkel exakt auf vierzehn Millimeter ein und maß die Küstenlinien im Bestand von ${loc} ab. Jeder dritte Meridianstrich zeigte einen feinen Doppelgrat vom nachgestochenen Kupfer. Neben der Lupe lag `,
      `, an dessen Leinenkante noch Graphitstaub haftete. Der Abgleich zwischen Farbbuch und Zollregister für `,
      ` ergab ein Zeitfenster von höchstens neunzig Minuten für den heimlichen Andruck auf einer Handzylinderpresse.`,
    ],
    exp2: (q, s, _st) => [
      `${q} beugte sich unter die grüne Schreibtischlampe und prüfte Spalte ${s + 2} des Stationsbuches. Anders als grobe Kioskdrucke ahmte dieses Blatt den `,
      `11-Punkt-Renaissance-Antiqua-Satz`,
      `, die gespiegelten Seitenränder und die feinen Fußnotenlinien exakt nach. Dennoch verriet das um zwei Grad steilere Kursiv-Et-Zeichen die Fälschung, wie ${q} unter Prüfnummer `,
      ` im Gießereiprotokoll festhielt.`,
    ],
    exp3: (p, loc) => [
      `Unter dem Steinbogen von ${loc} verebbte der Abendverkehr bis auf vereinzelte Straßenbahnen. Im stillen Lesesaal galt die strenge Regel, dass kein Akteur ohne belegte Akten- oder Beobachtungslage handeln durfte. Erst der dritte Frachtdurchschlag brachte Klarheit: Ein ausradiertes Komma hatte `,
      ` in `,
      ` verwandelt und das Gewicht zweier verpackter Kupferplatten zwischen gewöhnlichen Almanachen verborgen.`,
    ],
    exp4: (q, loc) =>
      `Entlang des mitteleuropäischen Korridors erschwerte der Winter jeden Fahrplan, erlaubte jedoch keinen einzigen Rechenfehler in der Zeitachse. Wer ${loc} mit dem Frühzug verließ, musste Passkontrolle, Lokwechsel und vierzig Minuten Zollabfertigung einplanen. ${q} trug jeden Abschnitt sauber auf liniertem Papier ein, damit parallele Kapitel auf die Viertelstunde genau zusammenpassten.`,
    exp5: (p, folio) => [
      `Am Rand von Folio ${folio} entdeckte ${p} ein winziges geometrisches Zeichen — einen achtstrahligen Kompassstern mit schwarzer Raute — in Archiv-Indigo jenseits des Bundstegs. Statt es als Zierstück abzutun, maß er den Durchmesser (`,
      `), dokumentierte die Kerbe am Nordoststrahl und übertrug den Fund in das `,
      `Verzeichnis der Handlungsrequisiten.`,
    ],
    exp6: (q, _st) => [
      `Zwanzig Minuten nach der vollen Stunde ratterte der Fernschreiber in der Nische an und schob einen schmalen Papierstreifen in die Holzschale. ${q} riss den Streifen sauber an der Messingkante ab und entschlüsselte die Fünfergruppen mit der Tabelle von Station `,
      `. Die Nachricht bestätigte, dass die Gegenseite den toten Briefkasten sechs Stunden früher geleert hatte, um echte Triester Lotungen vor Schließung des Winterfahrplans zu sichern.`,
    ],
  },
  plateCaptions: {
    'plate-01': { title: 'Tafel I — Kartografisches Archiv an der Ringstraße, Wien', caption: 'Hochauflösende Archivfotografie der Zedernholz-Kartenschränke, Messingzirkel und der Adria-Kupferplatte von 1938.' },
    'plate-02': { title: 'Tafel II — Morgennebel am Molo Audace, Triest', caption: 'Kontrastreiche Schwarzweiß-Archivaufnahme der Hafenpoller von Triest und eines Küstendampfers im Adriennebel.' },
    'plate-03': { title: 'Tafel III — Gegossene Bleimatrizen in der Basler Schriftgießerei', caption: '4:3-Makroaufnahme beweglicher Blei-Antimon-Lettern, Messing-Mikrometer und gravierter Kupfermatrize.' },
    'plate-04': { title: 'Tafel IV — Gotthard-Nachtexpress im Alpennebel', caption: 'Abendliche Eisenbahnfotografie unter genieteten Bahnsteighallen am Gotthardpass zur Schattenprüfung.' },
    'plate-05': { title: 'Tafel V — Buckram-Hauptbuch, Messinglupe & Wachssiegel', caption: 'Quadratische 1:1-Archivaufnahme des schieferblauen Leinenbandes, der Klapplupe und des Kompasssternsiegels.' },
  },
});

const SPANISH_PACK = buildCompactPack({
  code: 'es',
  bcp47: 'es-ES',
  direction: 'ltr',
  title: 'El Libro del Meridiano',
  subtitle: 'Crónica cartográfica de la Guerra Fría y banco tipográfico multiformato',
  series: 'Serie de Monografías de Archivo Northbridge · Volumen I',
  imprint: 'Prensa de Archivos Northbridge, Zúrich y Viena',
  edition: 'Edición de referencia multiformato (RTF 1.9 / OOXML / ODF 1.3 / EPUB 3.0)',
  frontMatterLabel: 'Preliminares',
  frontMatterTitle: 'Memoria editorial y Cronología',
  frontMatterSubheading: 'Memoria de verificación editorial y tipográfica',
  frontMatterIntro:
    'es un manuscrito literario de pruebas de más de 50.000 palabras diseñado para auditar conversores de RTF, DOCX, ODT, HTML, Markdown, texto plano y EPUB 3.0. Cada capítulo combina continuidad cartográfica estricta con tablas anidadas, listas Unicode de cuatro niveles, despachos de teletipo, cartas manuscritas, fotografías de archivo en alta resolución y notas al pie bidireccionales.',
  frontMatterRosterCaption: 'Tabla 0.1 — Agentes principales, rasgos observados y estaciones iniciales',
  rosterHeaders: ['Agente', 'Función editorial', 'Hábito registrado', 'Estación inicial'],
  chapterWord: 'Capítulo',
  appendixALabel: 'Apéndice A',
  appendixATitle: 'Cronología maestra y Matriz de tablas anidadas',
  appendixASubheading: 'A.1 Matriz de tensión de tablas anidadas y celdas combinadas',
  appendixAIntro:
    'Este apéndice reúne las claves de cifrado, pasos fronterizos ferroviarios y subtablas anidadas para comprobar que los motores de conversión a EPUB preservan fusiones horizontales, verticales y encabezados repetidos.',
  appendixATableCaption: 'Tabla A.1 — Matriz cronológica y criptográfica de las doce estaciones',
  appendixATableHeaders: ['Estación', 'Marca horaria (CET)', 'Pieza principal y subauditoría', 'Suma de control'],
  appendixBLabel: 'Apéndice B',
  appendixBTitle: 'Tipografía, pares sustitutos Unicode y paridad',
  appendixBSubheading: 'B.1 Banco de tensión tipográfica y estilos en línea anidados',
  figurePrefix: 'Lámina',
  tablePrefix: 'Tabla',
  footnotesHeading: 'Notas del capítulo',
  contentsHeading: 'Índice',
  reportClassEven: 'TELETIPO DE ARCHIVO · RESTRINGIDO',
  reportClassOdd: 'INTERCEPCIÓN DE CORREO · VERIFICADA',
  reportLabels: { from: 'DE:    ', to: 'PARA:  ', subj: 'ASUNTO:', body: 'TEXTO: ', redaction: 'CENSURA: ' },
  reportBodyTemplate: (t) =>
    `TRÁNSITO CONFIRMADO (${t}). TRES PRUEBAS EN COBRE COTEJADAS CON EL ORIGINAL DE FUNDICIÓN. DOS ANOMALÍAS SEÑALADAS EN LA COLUMNA DE SONDEO IV. CONSERVAR EL SOBRE SELLADO HASTA CONCILIACIÓN.`,
  reportRedactionText: '[ALIAS SUPRIMIDO POR PROTOCOLO 7B]',
  letterSalutation: (n) => `Estimada ${n}:`,
  letterPara1Parts: [
    'Te escribo a mano antes de que el correo nocturno cierre la valija de lona, pues la oficina de telégrafos guarda copia carbón de todo cable comercial superior a cuarenta palabras. El examen de ',
    ' confirmó nuestra peor sospecha: alguien con acceso a las matrices originales alteró la leyenda del meridiano antes de la encuadernación.',
  ],
  letterPara2Parts: [
    'Conserva la segunda llave de latón cosida en el forro del abrigo y no confíes en ningún horario que omita la parada aduanera. Nos reuniremos en la siguiente estación registrada en ',
    ' en cuanto concilie el último pliego de pruebas.',
  ],
  letterSignoff: 'Con máxima vigilancia,',
  listTitlePrefix: 'Jerarquía de verificación operativa',
  listLabels: {
    audit: 'Auditoría archivística primaria',
    auditRest: (a) => `Comprobar la integridad física de ${a} bajo luz rasante.`,
    paper: 'Inspección de papel y filigrana',
    paperRest: 'Confirmar papel de trapo de 115 g/m² con puntizones cada 26,5 mm.',
    micro: 'Control microtipográfico',
    microRest: 'Revisar ligaduras (ﬁ, ﬂ, ﬃ), interletrado y alineación de capitulares.',
    leaf: 'Hoja terminal nivel 4',
    leafRest: 'Registrar desviaciones en incrementos de ±0,05 pt; rechazar tramas fotográficas.',
    cross: 'Contraprueba nivel 4',
    crossRest: 'Verificar el registro recto/verso y la colocación exterior de los folios.',
    chrono: 'Auditoría de ancla cronológica',
    chronoRest: (t) => `Validar ${t} frente al horario maestro.`,
    custody: 'Protocolo de traspaso de custodia',
    custodyRest: (l) => `Anotar alias activos, estado físico y peso sellado antes de partir de ${l}.`,
    dual: 'Doble firma indeleble',
    dualRest: (p, q) => `${p} y ${q} refrendan los duplicados con tinta ferrogálica.`,
  },
  tableLabels: {
    caption: (n, l, s) => `Tabla ${n}.1 — Conciliación cronológica y de rumbo en ${l} (${s})`,
    headers: ['Índice', 'Evento operativo y lugar', 'Evidencia y subauditoría', 'Tiempo / Variación'],
    nestedCaption: 'Subtabla: Desviación angular',
    nestedHeaders: ['Eje', 'Delta (arcseg)'],
    primary: 'Inspección primaria — ',
    examined: (a) => `Examinado ${a}; sello testigo verificado.`,
    witness: 'Testigo secundario — ',
    confirmedPrefix: 'Confirmado ',
    chainLines: 'el espaciado de puntizones',
    confirmedSuffix: ' y la densidad de tinta frente a la Hoja IV.',
    merged: 'Resumen combinado del corredor: ',
    onClock: 'EN HORA',
  },
  quoteText:
    '«Nada desaparece en un taller de imprenta bien llevado. Incluso cuando una galera se funde de nuevo en el crisol, su huella permanece legible en el libro de consumo de tinta y en el peso de las resmas de papel de trapo.»',
  quoteAttrPrefix: '— Apostilla atribuida al Dr. Tomas Berek, Folio de inventario',
  footnoteLabels: {
    anchor: (r, d, l, t) => `Ancla cronológica del capítulo ${r}: ${d} · ${l}. Tránsito verificado: ${t}.`,
    ref: (s, b) => `Referencia de archivo (${s}/${String(b + 1).padStart(2, '0')}): contrastada con la Cronología maestra Northbridge (±2 min).`,
    typo: 'Nota tipográfica: cuerpo serif de 11 pt, interlineado 1,42× y control estricto de líneas viudas y huérfanas.',
    custody: (a) => `Cadena de custodia: pieza registrada (${a}), sin alteraciones desde la entrega anterior.`,
    carto: 'Precisión cartográfica: residuo de triangulación σ = 0,018″ sobre tres hitos fijos (véase Apéndice A).',
    teletype: (s) => `Procedencia de teletipo (${s}): transmitido en cinta Baudot de 5 canales; estilo monoespaciado conservado.`,
    table: (n) => `Nota de auditoría Tabla ${n}.1: anclada dentro de una celda combinada para probar la extracción EPUB.`,
    list: 'Nota de viñetas personalizadas: cuatro glifos Unicode distintos (◆, ◇, ❧, ▸) en cuatro niveles.',
    scene: (s, sc, f) => `Verificación editorial (${s} · Escena ${sc}): cotejada con el Folio ${f}.`,
    appA: 'Nota del Apéndice A dentro de una tabla anidada: verifique el salto bidireccional en su lector EPUB.',
  },
  sceneSubheadings: [
    'Procedencia de archivo y peritaje de papel',
    'Horario ferroviario y control fronterizo',
    'Auditoría de matrices de fundición',
    'Frecuencias cifradas y relevos telegráficos',
    'Traspaso de custodia y vigilancia',
    'Apostillas marginales y continuidad',
    'Cotejo de galeradas en imprenta',
    'Despacho nocturno y libro de estación',
    'Triangulación de rumbos costeros',
    'Cosido de encuadernación y filigranas',
    'Discrepancia de peso en la valija',
    'Balance final antes de la partida',
  ],
  chapters: [
    { title: 'El inventario de planchas en la Ringstrasse', dateline: 'Miércoles, 14 de noviembre de 1962 · 07:15 CET', location: 'Viena, Primer Distrito', artifact: 'la plancha batimétrica grabada en 1938 del Alto Adriático', transitDetail: 'Expreso 412 saliendo de Südbahnhof a las 11:05 CET (4 h 35 m a Graz)', leadIn: 'Antes de que el', openingRest: 'primer tranvía despejara los raíles escarchados de la Ringstrasse, Henrik Lindholm abrió el armario de cedro y comprobó que el sello de latón del cajón catorce había girado un cuarto de milímetro.' },
    { title: 'Los manifiestos del apartadero de Graz', dateline: 'Miércoles, 14 de noviembre de 1962 · 15:40 CET', location: 'Graz, Depósito del Valle del Mur', artifact: 'un talón de carga lacrado con dos taras contradictorias', transitDetail: 'Mercancías nocturno 88 por la frontera de Spielfeld (52 min de aduana)', leadIn: 'La lluvia golpeaba la', openingRest: 'marquesina de hierro del andén dos mientras el inspector Emil Varga colocaba la copia carbón junto a un calibrador de latón y señalaba sin hablar la columna de kilogramos.' },
    { title: 'Sondeos frente al Molo Audace', dateline: 'Jueves, 15 de noviembre de 1962 · 06:15 CET', location: 'Trieste, Sector del Puerto Franco', artifact: 'el almanaque de mareas ahuecado y encuadernado en bucarán pizarra', transitDetail: 'Vapor costero San Marco atracando en el muelle 4 a las 06:00 CET; aduana 25 min', leadIn: 'La bruma salina cruzaba', openingRest: 'los bolardos de piedra del Molo Audace mientras Marta Kováč contaba cuatro pitidos largos de la lancha aduanera, confirmando un retraso exacto de dieciocho minutos.' },
    { title: 'La sustitución fotográfica de Venecia', dateline: 'Jueves, 15 de noviembre de 1962 · 19:30 CET', location: 'Venecia, Encuadernación de Dorsoduro', artifact: 'una copia al bromuro recortada tres puntos más estrecha que su guarda de lino', transitDetail: 'Rapido directo 19 de Trieste Centrale a Venezia Santa Lucia (2 h 08 m)', leadIn: 'Bajo la luz ámbar', openingRest: 'del taller de Dorsoduro, el Dr. Tomas Berek inclinó ambos pliegos a quince grados hasta que las líneas de agua del papel de trapo delataron la reproducción fotográfica.' },
    { title: 'Coche-cama a través del San Gotardo', dateline: 'Viernes, 16 de noviembre de 1962 · 02:10 CET', location: 'Corredor ferroviario Chiasso–Airolo', artifact: 'un recibo de coche-comedor perforado con cuatro dígitos de zona', transitDetail: 'Expreso nocturno del Gotardo (Milán–Zúrich), túnel de 15 km en 14 min', leadIn: 'En la parada aduanera', openingRest: 'de Chiasso, Henrik Lindholm mantuvo la mano izquierda apoyada sobre el cierre de latón de su maleta, el gesto sereno que usaba siempre que contaba pasos a lo largo de un pasillo oscuro.' },
    { title: 'El libro de cajas de la Bahnhofstrasse', dateline: 'Viernes, 16 de noviembre de 1962 · 09:05 CET', location: 'Zúrich, Anexo de Bóvedas Tres', artifact: 'el registro de doble llave de octubre y noviembre de 1962', transitDetail: 'Llegada a Zúrich HB a las 08:20 CET; 18 minutos a pie por Bahnhofstrasse', leadIn: 'El anexo de bóvedas', openingRest: 'olía a virutas de cedro seco y aceite mineral cuando Nadine Orell abrió el folio noventa y cuatro y rastreó una firma fechada treinta y seis horas antes de la llegada del firmante.' },
    { title: 'Frecuencias telegráficas sobre Berna', dateline: 'Sábado, 17 de noviembre de 1962 · 14:20 CET', location: 'Berna, Central Telegráfica Federal', artifact: 'una cinta Baudot perforada de cinco canales empalmada en el cuadro 118', transitDetail: 'Intercity Zúrich–Berna (1 h 28 m); tranvía 9 hasta Helvetiaplatz', leadIn: 'Dentro de la cabina', openingRest: 'acústica de la central federal, Marta Kováč pasó la cinta de papel marfil por el lector manual y marcó el segundo exacto del salto de seis kilociclos.' },
    { title: 'Metal tipográfico en la fundición de Basilea', dateline: 'Domingo, 18 de noviembre de 1962 · 10:45 CET', location: 'Basilea, Barrio de imprentas de Kleinbasel', artifact: 'una galerada impresa con matrices Garamond de 11 puntos dispares', transitDetail: 'Expreso SBB Berna–Basilea (1 h 12 m); transbordador del Rin 6 min', leadIn: 'El plomo antimoniado se', openingRest: 'enfriaba en lingotes plateados sobre el banco de fundición mientras el Dr. Tomas Berek ampliaba con la lupa la letra g cursiva forjada en Leipzig.' },
    { title: 'La valija diplomática en Ginebra', dateline: 'Lunes, 19 de noviembre de 1962 · 08:30 CET', location: 'Ginebra, Quai du Mont-Blanc', artifact: 'una saca de lona cuyo precinto de plomo mostraba una marca invertida', transitDetail: 'Tren directo Basilea–Ginebra vía Biel/Bienne (2 h 54 m)', leadIn: 'La niebla ascendía del', openingRest: 'lago Lemán en cintas translúcidas mientras Nadine Orell comparaba el precinto de plomo del correo de Viena con la impronta registrada once meses antes.' },
    { title: 'Curvas alpinas sobre Innsbruck', dateline: 'Lunes, 19 de noviembre de 1962 · 21:15 CET', location: 'Innsbruck, Acceso del Brennero', artifact: 'un mapa topográfico entelado marcado a lo largo de la isobara de 1.400 m', transitDetail: 'Arlberg Express Zúrich–Innsbruck (3 h 55 m); control de cadenas 18 min', leadIn: 'La nieve cubría los', openingRest: 'aisladores telefónicos sobre el acceso del Brennero mientras Henrik Lindholm comparaba el cuentakilómetros con su horario de bolsillo.' },
    { title: 'Auditoría en el muelle de Praga', dateline: 'Martes, 20 de noviembre de 1962 · 13:50 CET', location: 'Praga, Anexo de Archivos del Moldava', artifact: 'la tercera columna perdida del libro de triangulación del Danubio', transitDetail: 'Enlace ferroviario Salzburgo–Linz–České Budějovice (6 h 40 m con pasaportes)', leadIn: 'Las barcazas empujaban bloques', openingRest: 'de hielo gris bajo los pilares de piedra del Moldava cuando Marta Kováč alineó el papel vegetal sobre el registro municipal de crecidas.' },
    { title: 'Conciliación en la línea de sector de Berlín', dateline: 'Miércoles, 21 de noviembre de 1962 · 22:50 CET', location: 'Berlín, Paso de Sector Charlie', artifact: 'el folio maestro que reúne plancha de cobre, prueba y registro cifrado', transitDetail: 'Correo nocturno Praga–Dresde–Berlín (7 h 15 m; dos controles de tránsito)', leadIn: 'Las lámparas de arco', openingRest: 'trazaban una geometría nítida sobre los adoquines húmedos mientras Henrik Lindholm cerraba el libro en bucarán con cada rumbo ajustado a un solo reloj.' },
  ],
  proseTemplates: {
    beat1a: (p, q, loc, _tr, art) => [
      `${p} extendió la lámina translúcida sobre la mesa de roble en ${loc}, sujetando las esquinas con cuatro pesas cilíndricas de latón para que la humedad no curvara el respaldo de lino. Cada marca a lápiz en el margen izquierdo correspondía a una llegada comprobada en `,
      `, sin horas sin justificar entre puestos fronterizos.`,
      ` Frente a él, ${q} contrastó la escala grabada con ${art}, comprobando que un desplazamiento deliberado de cuatro segundos de arco desviaba los sondeos en más de noventa metros.`,
    ],
    beat1b: (p, q, _st) => [
      `«Un adversario que sustituye una carta entera despierta sospechas inmediatas», señaló ${q} golpeando suavemente el folio recto con la plegadera de hueso. «Resulta mucho más limpio imitar la tipografía y alterar una sola columna de sondeo.» ${p} anotó la anomalía bajo el código `,
      `, tachó la hipótesis anterior como `,
      `ruido de corredor sin verificar`,
      ` y registró la lectura barométrica confirmada de la estación `,
    ],
    beat2a: (p, loc) => [
      `Ningún asiento dependía de la intuición ni de rumores; cada conclusión debía respaldarse en indicios físicos verificables. En el cajón inferior de `,
      ` reposaban tres recibos sellados y una tira de papel cebolla con el conteo de tiradas. Al cotejarla, ${p} detectó dos pruebas sin registrar antes de las `,
    ],
    beat2b: (q, _loc) => [
      `Tras la revisión de encuadernación, ${q} comprobó la matriz de conocimiento sobre las frecuencias revisadas. Solo dos oficiales en `,
      ` tenían llave del cajón cifrado, demostrando que la enmienda nació dentro de la propia oficina regional de prensa.`,
    ],
    beat3a: (p, loc, art) =>
      `Más allá de los ventanales de ${loc}, el crepúsculo caía sobre las cornisas de piedra. ${p} guardó la lupa plegable de latón, dos barras de lacre nuevas y ${art} dentro de la cartera encerada tras repasar el inventario de entrega.`,
    beat3b: (p, q) => [
      `Antes de partir, ${p} redactó un volante breve en mayúsculas de máquina y lo ocultó tras el lomo del horario ferroviario. Si ${q} llegaba a la central antes del alba, confirmaría el bloqueo del transmisor secundario en `,
      ` con un límite de atenuación de `,
      `, invalidando cualquier salvoconducto sin doble firma.`,
    ],
    beat4a: (q) => [
      `En la segunda revisión del archivo epistolar, ${q} advirtió un hábito revelador del escribiente: cada vez que un envío cruzaba una frontera alpina, sustituía los números romanos por cifras arábigas subrayadas (`,
      `) y trazaba una línea punteada bajo el cuño aduanero, la misma huella detectada en el registro portuario de Trieste.`,
    ],
    beat4b: (p, q) =>
      `«Observe el espacio junto a la raya tipográfica», indicó ${p} acercando la lupa hacia ${q}. «En las ediciones legítimas de Viena el cajista mantiene un ajuste impecable, mientras que los pliegos falsos delatan la composición apresurada.»`,
    exp1: (p, loc, roman, s, idx, _art, _tr) => [
      `Durante el pase documental ${roman}.${s + 1}.${idx + 1}, ${p} fijó el compás de puntas en catorce milímetros exactos y recorrió las curvas costeras archivadas en ${loc}. Cada tercer trazo meridiano mostraba una rebaba doble de buril. Junto a la lupa descansaba `,
      `, cuya orilla conservaba restos de grafito. Al cruzar el vale de tinta con el libro de aduanas de `,
      `, quedó probado que solo existió una ventana de noventa minutos para humedecer, tirar y secar la prueba clandestina.`,
    ],
    exp2: (q, s, _st) => [
      `${q} se inclinó bajo la lámpara verde para revisar la columna ${s + 2} del registro de estación. A diferencia de los impresos comerciales, este ejemplar imitaba con destreza la `,
      `romana antigua de 11 puntos`,
      `, los márgenes enfrentados y los filetes de las notas de marea. Sin embargo, el signo et cursivo se inclinaba dos grados de más, dato que ${q} asentó bajo la clave `,
      ` en el cuaderno de fundición.`,
    ],
    exp3: (p, loc) => [
      `Bajo los soportales de ${loc}, el tráfico nocturno se reducía al paso esporádico de un tranvía. En la sala de lectura regía una disciplina absoluta: nadie actuaba sin prueba documental sobre la página. Solo al recibir el triplicado carbón pudo ${p} confirmar que una coma borrada había convertido `,
      ` en `,
      `, ocultando el peso exacto de dos planchas de cobre embaladas entre almanaques municipales.`,
    ],
    exp4: (q, loc) =>
      `En todo el corredor centroeuropeo, el invierno complicaba los enlaces sin justificar ningún fallo en la aritmética cronológica. Todo correo que salía de ${loc} en el expreso matinal debía sumar pasaportes, cambio de locomotora y cuarenta minutos de aduana. ${q} trazó cada tramo en papel rayado para que los capítulos paralelos cuadraran al cuarto de hora.`,
    exp5: (p, folio) => [
      `En el margen del folio ${folio}, ${p} descubrió una marca diminuta —una estrella de brújula de ocho puntas con un rombo negro— estampada en azul índigo fuera de la caja. En lugar de considerarla un mero adorno, midió su diámetro (`,
      `), anotó la muesca en el rayo noreste y la registró en el `,
      `Inventario de objetos de continuidad.`,
    ],
    exp6: (q, _st) => [
      `A veinte minutos de la hora en punto, el teletipo de la alcoba cobró vida deslizando una tira de papel crema sobre la bandeja de madera. ${q} cortó la cinta contra la cuchilla de latón y descifró los grupos de cinco cifras con la tabla asignada a la estación `,
      `. El despacho confirmaba que la oficina rival había vaciado el buzón muerto seis horas antes para asegurar los sondeos auténticos de Trieste antes del cierre invernal.`,
    ],
  },
  plateCaptions: {
    'plate-01': { title: 'Lámina I — Archivo cartográfico de la Ringstrasse, Viena', caption: 'Fotografía de archivo en alta resolución de cajones de cedro, compases de latón y la plancha del Adriático de 1938.' },
    'plate-02': { title: 'Lámina II — Niebla matinal en el Molo Audace, Trieste', caption: 'Fotografía monocroma en gelatina de plata de los bolardos portuarios de Trieste y un vapor costero entre la bruma.' },
    'plate-03': { title: 'Lámina III — Matrices de plomo en la fundición de Basilea', caption: 'Macrofotografía documental 4:3 de tipos móviles de plomo, micrómetro de latón y punzón de cobre grabado.' },
    'plate-04': { title: 'Lámina IV — Expreso nocturno del Gotardo bajo la niebla alpina', caption: 'Fotografía ferroviaria nocturna bajo marquesinas metálicas remachadas para verificar el detalle en sombras.' },
    'plate-05': { title: 'Lámina V — Libro en bucarán, lupa de latón y sello de lacre', caption: 'Bodegón archivístico cuadrado 1:1 del registro encuadernado en tela pizarra, lupa plegable y sello carmesí.' },
  },
});

const JAPANESE_PACK = buildCompactPack({
  code: 'ja',
  bcp47: 'ja-JP',
  direction: 'ltr',
  title: '子午線台帳',
  subtitle: '冷戦期海図測量記録および多形式組版検証ベンチマーク',
  series: 'ノースブリッジ公文書叢書・第一巻',
  imprint: 'ノースブリッジ公文書出版（チューリッヒ・ウィーン）',
  edition: '多形式組版検証リファレンス版（RTF 1.9 / OOXML / ODF 1.3 / EPUB 3.0）',
  frontMatterLabel: '前付',
  frontMatterTitle: '編集趣意書と統一時系列',
  frontMatterSubheading: '編集方針および多形式組版検証要綱',
  frontMatterIntro:
    'は、RTF・DOCX・ODT・HTML・Markdown・プレーンテキストおよびEPUB 3.0変換エンジンの組版整合性を検証するために執筆された長編試験原稿です。各章は厳密な時刻表考証のもと、入れ子表、四階層カスタム箇条書き、等幅テレタイプ電文、書簡、高解像度記録写真、双方向脚注を網羅しています。',
  frontMatterRosterCaption: '表0.1 — 主要担当官、行動特性および初期配置拠点',
  rosterHeaders: ['担当官', '編集・調査役割', '追跡された癖・行動記録', '初期拠点'],
  chapterWord: '第章',
  appendixALabel: '付録A',
  appendixATitle: '全十二拠点統一時系列・入れ子表検証マトリクス',
  appendixASubheading: 'A.1 セル結合および多重入れ子表の変換耐性マトリクス',
  appendixAIntro:
    '本付録では、RTFおよびOOXMLからEPUBへの変換時に横結合・縦結合・見出し行反復・右揃え数値・入れ子副表が正しく保持されるかを検証するための暗号鍵および国境通過記録を集約しています。',
  appendixATableCaption: '表A.1 — 全十二拠点時系列・暗号検証マトリクス',
  appendixATableHeaders: ['拠点', '記録時刻（CET）', '主要資料および副表監査', '照合チェックサム'],
  appendixBLabel: '付録B',
  appendixBTitle: '和欧混植・Unicodeサロゲートペア検証集',
  appendixBSubheading: 'B.1 インライン装飾積層および多言語文字コード耐性試験',
  figurePrefix: '図版',
  tablePrefix: '表',
  footnotesHeading: '章末脚注',
  contentsHeading: '目次',
  reportClassEven: '公文書テレタイプ・取扱注意',
  reportClassOdd: '伝令傍受記録・照合済',
  reportLabels: { from: '発信: ', to: '宛先: ', subj: '件名: ', body: '本文: ', redaction: '黒塗抹消: ' },
  reportBodyTemplate: (t) =>
    `輸送行程確認済（${t}）。銅版刷三葉ヲ活字鋳造所原本ト照合。水深第四欄ニ二件ノ異常値ヲ検出。照合完了マデ封印封筒ヲ厳重保管サレタシ。`,
  reportRedactionText: '［規約7Bニヨリ連絡員偽名ヲ抹消］',
  letterSalutation: (n) => `親愛なる${n}へ、`,
  letterPara1Parts: [
    '夜間伝令が帆布袋を封じる前に手書きで記しています。当地の電信局は四十語を超える商用電報のカーボン複写をすべて保管しているためです。',
    'を精査した結果、最悪の懸念が裏付けられました。元の活字母型に触れられる何者かが、沿岸版の製本直前に子午線凡例を書き換えています。',
  ],
  letterPara2Parts: [
    '二本目の真鍮鍵は外套の裏地に縫い込んだままにし、国境での通関待機を省いた時刻表は決して信用しないでください。最終校正刷りの照合を終え次第、',
    'に記された次の拠点で合流します。',
  ],
  letterSignoff: '細心の警戒を込めて、',
  listTitlePrefix: '実務検証階層',
  listLabels: {
    audit: '一次公文書監査',
    auditRest: (a) => `斜光下で${a}の物理的保全状態を確認すること。`,
    paper: '用紙・透かし検査',
    paperRest: '115g/m²コットン紙および26.5mm間隔の簀の目を確認する。',
    micro: 'マイクロタイポグラフィ確認',
    microRest: '合字（ﬁ, ﬂ, ﬃ）、字詰め、ドロップキャップのベースラインを監査する。',
    leaf: '第四階層末端項目',
    leafRest: '±0.05pt単位で差異を記録し、網点印刷の痕跡がある葉は即時除外する。',
    cross: '第四階層交差確認',
    crossRest: '表裏の見当精度とノンブル外端配置を確認する。',
    chrono: '統一時計照合',
    chronoRest: (t) => `行程（${t}）を基準時刻表と照合する。`,
    custody: '保管引継規約',
    custodyRest: (l) => `${l}出発前に有効偽名・物理状態・封印重量を記録する。`,
    dual: '二重署名確認',
    dualRest: (p, q) => `${p}および${q}が耐水インクで複写伝票に連署する。`,
  },
  tableLabels: {
    caption: (n, l, s) => `表${n}.1 — ${l} 時系列・輸送・方位照合表（${s}）`,
    headers: ['符号', '実務事象・拠点', '検証資料および入れ子監査', '所要／偏差'],
    nestedCaption: '副表：微小方位偏差',
    nestedHeaders: ['軸', '偏差（秒角）'],
    primary: '一次点検 — ',
    examined: (a) => `${a}を精査し、立会封印を確認。`,
    witness: '二次立会 — ',
    confirmedPrefix: '鋳造所第四葉と照合し、',
    chainLines: '簀の目間隔',
    confirmedSuffix: 'およびインク濃度を確認。',
    merged: '回廊結合要約：',
    onClock: '定時照合',
  },
  quoteText:
    '「正しく管理された印刷室から痕跡が完全に消えることはない。たとえ組版が崩され溶解炉に戻されても、印刷工のインク消費台帳と湿し紙の連重量には確かな記録が残る。」',
  quoteAttrPrefix: '— トマス・ベレク博士の欄外覚書、目録フォリオ',
  footnoteLabels: {
    anchor: (r, d, l, t) => `第${r}章 時系列基準：${d}・${l}。確認済輸送：${t}。`,
    ref: (s, b) => `公文書参照（${s}/${String(b + 1).padStart(2, '0')}）：ノースブリッジ統一時系列と誤差±2分以内で照合済。`,
    typo: '組版監査注：本文11pt明朝・行送り1.42倍、禁則および孤立行抑制を適用。',
    custody: (a) => `保管履歴：資料（${a}）は前巻引継時より状態変化なし。`,
    carto: '測地精度注記：三定点三角測量残差 σ = 0.018″（詳細は付録A参照）。',
    teletype: (s) => `テレタイプ出所（${s}）：5単位ボードー符号伝送、等幅書体保持。`,
    table: (n) => `表${n}.1 監査注：結合セル内部からの脚注抽出耐性を検証。`,
    list: 'カスタム箇条書き注：四種のUnicode記号（◆, ◇, ❧, ▸）を四階層で定義。',
    scene: (s, sc, f) => `編集照合（${s}・場面${sc}）：フォリオ${f}と交差確認済。`,
    appA: '付録A入れ子表内脚注：EPUB閲覧器で双方向リンクが機能することを確認してください。',
  },
  sceneSubheadings: [
    '公文書来歴と用紙鑑識',
    '鉄道時刻表と国境通関照合',
    '鋳造所活字圧痕監査',
    '暗号周波数と電信中継検証',
    '保管引継と連絡経路監視',
    '欄外記法と行動一貫性',
    '印刷所ゲラ刷り対照',
    '夜間電文と拠点日誌',
    '海図方位三角測量',
    '製本糸綴じと透かし検査',
    '外交郵袋重量差異の検証',
    '出発前最終拠点集計',
  ],
  chapters: [
    { title: 'リングシュトラーセの銅版目録', dateline: '1962年11月14日（水）07:15 CET', location: 'ウィーン第一区', artifact: '1938年製上部アドリア海深浅銅版原板', transitDetail: '急行412列車 南駅11:05発（グラーツまで4時間35分）', leadIn: '朝の路面電車が', openingRest: '霜の降りたリングシュトラーセの軌条を走り抜ける前、ヘンリク・リンドホルムは杉材の地図棚を解錠し、十四番引き出しの真鍮封印が合い印から四分の一ミリずれていることを確認した。' },
    { title: 'グラーツ側線の貨物目録', dateline: '1962年11月14日（水）15:40 CET', location: 'グラーツ・ムール渓谷操車場', artifact: '二つの矛盾した風袋重量が記された封蝋付貨物送り状', transitDetail: '夜間貨物88列車 シュピールフェルト国境経由（通関停車52分）', leadIn: '冷たい雨が二番線', openingRest: 'の鉄骨屋根を垂直に打ち続ける中、エミル・ヴァルガ査察官はカーボン複写の目録を真鍮ノギスの横に広げ、書き換えられた重量欄を無言で指し示した。' },
    { title: 'モロ・アウダーチェ沖の測深', dateline: '1962年11月15日（木）06:15 CET', location: 'トリエステ自由港区域', artifact: '石板色バックラム装の繰り抜かれた海軍潮汐暦', transitDetail: '沿岸汽船サン・マルコ号 06:00第四岸壁着・通関25分', leadIn: '塩気を帯びた朝霧が', openingRest: 'モロ・アウダーチェの石造係船柱を包む中、マルタ・コヴァーチは税関艇の汽笛が四度長く鳴るのを数え、北岸壁の入港許可が正確に十八分遅らされたことを確信した。' },
    { title: 'ヴェネツィアの写真複写すり替え', dateline: '1962年11月15日（木）19:30 CET', location: 'ヴェネツィア・ドルソドゥーロ製本所', artifact: '麻布の喉余白より三ポイント狭く断裁された印画紙密着焼き', transitDetail: '直通ラピド19列車 トリエステ中央〜サンタ・ルチア（2時間08分）', leadIn: '琥珀色の安全灯の', openingRest: '下で、トマス・ベレク博士は二枚の海図を十五度の斜光に傾け、コットン紙の簀の目が銅版原刷りと写真複写を見分ける瞬間を待った。' },
    { title: 'ゴッタルド越えの夜行寝台', dateline: '1962年11月16日（金）02:10 CET', location: 'キアッソ〜アイロロ鉄道回廊', artifact: '四つの運賃区域番号が穿孔された食堂車領収書', transitDetail: 'ゴッタルド夜行急行（ミラノ〜チューリッヒ）15kmトンネル通過14分', leadIn: 'キアッソのスイス税関', openingRest: '停車中、ヘンリク・リンドホルムは左手のひらを真鍮の鞄留め具に平らに添えたまま、暗い廊下を近づく足音を静かに数えていた。' },
    { title: 'バーンホフシュトラーセ貸金庫台帳', dateline: '1962年11月16日（金）09:05 CET', location: 'チューリッヒ第三金庫別館', artifact: '1962年10月から11月を網羅する複鍵保管台帳', transitDetail: 'チューリッヒ中央駅08:20着・徒歩18分', leadIn: '第三金庫別館には', openingRest: '乾いた杉の削り屑と鉱物油の匂いが漂っていた。ナディーヌ・オレルは台帳九十四頁を開き、署名者が入国する三十六時間前に記された没食子インクの筆跡を辿った。' },
    { title: 'ベルン上空の電信周波数', dateline: '1962年11月17日（土）14:20 CET', location: 'ベルン連邦電信交換局', artifact: '第118コマで継ぎ合わされた五単位ボードー穿孔テープ', transitDetail: 'チューリッヒ〜ベルン急行（1時間28分）・市電9系統', leadIn: '防音ブースの内部で', openingRest: 'マルタ・コヴァーチは象牙色の紙テープを手動読取機に通し、搬送波が公表気象帯域から正確に六キロサイクル下がった瞬間を鉛筆で印付けた。' },
    { title: 'バーゼル活字鋳造所の地金', dateline: '1962年11月18日（日）10:45 CET', location: 'バーゼル・クラインバーゼル印刷街', artifact: '不揃いな11ポイント・ガラモン母型で刷られたゲラ刷り', transitDetail: 'ベルン〜バーゼルSBB急行（1時間12分）・ライン渡し船6分', leadIn: 'アンチモン鉛が鋳造台の', openingRest: '上で細い銀色のインゴットへと冷え固まる傍らで、トマス・ベレク博士は拡大鏡越しに偽造水深表のイタリック小文字gがライプツィヒ製母型であることを指摘した。' },
    { title: 'ジュネーヴの外交郵袋', dateline: '1962年11月19日（月）08:30 CET', location: 'ジュネーヴ・モンブラン河岸', artifact: '逆向きの鋳造所刻印を持つ鉛封の帆布郵袋', transitDetail: 'バーゼル〜ジュネーヴ直通列車（ビール経由・2時間54分）', leadIn: 'レマン湖の湖面から', openingRest: '半透明の霧が立ち昇る中、ナディーヌ・オレルはウィーン伝令袋の鉛封を十一個月前に外務省台帳へ登録された真鍮印影と照合した。' },
    { title: 'インスブルック高地のアルプス九十九折', dateline: '1962年11月19日（月）21:15 CET', location: 'インスブルック・ブレンナー取付路', artifact: '標高千四百メートル等圧線に沿って刻まれた布裏打ち地形図', transitDetail: 'アールベルク急行（3時間55分）・チェーン検問18分', leadIn: 'ブレンナー峠の電柱', openingRest: '碍子に雪が積もる中、ヘンリク・リンドホルムは走行距離計と懐中時刻表を照らし合わせ、夕刻にボルツァーノを発った連絡車が二十二時前に到達できないことを計算した。' },
    { title: 'プラハ河岸の公文書監査', dateline: '1962年11月20日（火）13:50 CET', location: 'プラハ・ヴルタヴァ公文書別館', artifact: 'ドナウ三角測量台帳の欠落していた第三欄', transitDetail: 'ザルツブルク〜リンツ〜ブジェヨヴィツェ連絡（国境審査含み6時間40分）', leadIn: '河川艀が灰色の氷塊を', openingRest: 'ヴルタヴァ川の石橋脚の下へ押し流す中、マルタ・コヴァーチは半透明のトレーシング紙を市営洪水台帳に重ね、欠落していた三つの三角点が一直線に揃うのを見届けた。' },
    { title: 'ベルリン境界線での最終照合', dateline: '1962年11月21日（水）22:50 CET', location: 'ベルリン・チェックポイント・チャーリー', artifact: '銅版・校正刷り・暗号記録を統合した最終正本フォリオ', transitDetail: '夜間回廊便プラハ〜ドレスデン〜ベルリン（7時間15分・二度の通過検査）', leadIn: 'アーク灯が濡れた', openingRest: '石畳に鋭い幾何学模様を落とす境界線で、ヘンリク・リンドホルムはすべての方位と輸送時刻が一つの時計へ帰結したことを確認し、バックラム装の台帳を静かに閉じた。' },
  ],
  proseTemplates: {
    beat1a: (p, q, loc, _tr, art) => [
      `${p}は${loc}の楢材製図台に半透明の測量図を広げ、湿気で麻布裏打ちが反らぬよう四隅を円筒形の真鍮文鎮で押さえた。西側余白の鉛筆目盛りはすべて`,
      `に記録された鉄道・船舶の到着時刻と一致し、国境検問の間に空白の時間は一分も残されていなかった。`,
      `向かいの${q}は刻印された子午線目盛りを${art}と照合し、わずか四秒角の意図的なずれが錨地の測深位置を九十メートル以上狂わせていることを見抜いた。`,
    ],
    beat1b: (p, q, _st) => [
      `「海図全体を取り替えれば即座に疑念を招く」と${q}は骨べらの腹で奇数頁ノンブルを軽く叩きながら語った。「書体と紙目を忠実に模倣し、水先案内人が二度見しない一列だけを書き換えるほうが遥かに巧妙だ。」${p}はその差異を索引`,
      `に登録し、以前の仮説を`,
      `未確認の回廊雑音`,
      `として取り消したうえで、拠点`,
    ],
    beat2a: (p, loc) => [
      `台帳の記載は勘や伝聞を一切排し、紙面上の物理的痕跡によって裏付けられる必要があった。${loc}`,
      `の登記机の下段引き出しには三枚の消印付領収書と印刷枚数控えが残されていた。${p}が印刷工程表と突合すると、午前`,
    ],
    beat2b: (q, _loc) => [
      `製本監査の後、${q}は改訂周波数表を受領した拠点を示す知識マトリクスを再確認した。`,
      `で暗号引き出しの鍵を所持する書記官は二名のみであり、改竄が地域印刷局の内部から発したことが確定した。`,
    ],
    beat3a: (p, loc, art) =>
      `${loc}の公文書館の窓外に夕闇が降りるころ、${p}は折りたたみ式真鍮ルーペ、未使用の封蝋二本、そして${art}を油布鞄に収め、引継目録と一点ずつ照合してから留め革を締めた。`,
    beat3b: (p, q) => [
      `出発前、${p}は等幅活字風のブロック体で簡潔な確認票を作成し、時刻表の背表紙裏に差し込んだ。${q}が夜明け前に交換局へ到達すれば、予備送信機が`,
      `に固定され、減衰上限が`,
      `に保たれていることが直ちに確認できる手はずであった。`,
    ],
    beat4a: (q) => [
      `書簡アーカイブの二度目の精査で、${q}は書記官の欄外記法に特有の癖を発見した。アルプス鉄道国境を越える貨物に限って、ローマ数字ではなく下線付きアラビア数字（`,
      `）を用い、税関印の下に点線を引く習慣がトリエステ港湾日誌と完全に一致していたのである。`,
    ],
    beat4b: (p, q) =>
      `「全角ダッシュ前後のアキに注目してほしい」と${p}はルーペを${q}へ滑らせた。「正規のウィーン版では植字工が均一な約物処理を守っているが、偽造葉では語間が不揃いに開き、機械変換の癖が露呈している。」`,
    exp1: (p, loc, roman, s, idx, _art, _tr) => [
      `資料照合${roman}.${s + 1}.${idx + 1}において、${p}はデバイダを正確に十四ミリへ合わせ、${loc}に保管された沿岸等深線を順に測った。三本ごとの子午線ハッチには焼き鈍しを省いた銅版追刻特有の微細なバリが残っていた。ルーペの脇に置かれた`,
      `の布端には、十一月禁輸前に分類を担当した書記官の黒鉛跡がかすかに残っている。インク出庫伝票と`,
      `の通関台帳を突合した結果、手引き円筒印刷機で偽造校正刷りを湿し、刷り上げ、乾燥させることが可能だった時間帯はわずか九十分間に絞られた。`,
    ],
    exp2: (q, s, _st) => [
      `${q}は緑色の笠付きデスクランプの下へ身を乗り出し、拠点台帳の第${s + 2}欄を点検した。港の売店で出回る粗雑な商業印刷とは異なり、この標本は`,
      `11ポイント古典セリフ体`,
      `の比率と左右見開き余白、潮汐脚注の極細罫線まで精巧に再現していた。しかし熟練の鋳造家の目は欺けず、イタリックのアンパサンドが二度急傾斜している事実を確認コード`,
      `として台帳に記録した。`,
    ],
    exp3: (p, loc) => [
      `${loc}の石造アーチの外では、夜の交通が時折通る路面電車と夜警の足音だけに静まっていた。閲覧室では「作中で物理的・文書的に立証された情報のみで行動する」という原則が厳守されていた。夕刻の郵袋で届いた三枚目のカーボン複写を並べて初めて、${p}は消された小数点が`,
      `を`,
      `へと書き換え、市営年鑑の荷に紛れ込ませた二箱の銅版重量を隠蔽していた事実を確定させた。`,
    ],
    exp4: (q, loc) =>
      `中欧回廊の冬天候はあらゆるダイヤを複雑にしたが、時系列算術の曖昧さは一切許されなかった。早朝急行で${loc}を発つ伝令であっても、旅券検査・機関車連結・外交貨物の四十分通関を省くことはできない。${q}は罫紙に勾配を木炭、電信中継間隔をコバルトインクで記入し、並行章の時刻が十五分単位で完全に噛み合うよう統一時計を検証した。`,
    exp5: (p, folio) => [
      `フォリオ${folio}の余白で、${p}は喉罫線の外側に藍色インクで鮮明に押された極小の幾何学印――黒い菱形を囲む八芒星コンパス――を発見した。単なる装飾とみなさず直径（`,
      `）を計測し、北東の光芒にある微細な欠けを記録して`,
      `継続小道具台帳へ登録した。`,
    ],
    exp6: (q, _st) => [
      `毎時二十分、壁龕のテレタイプ受信機が軽快な打鍵音とともに淡黄色の紙テープを木製受け皿へ送り出した。${q}は真鍮の鋸刃でテープを真っ直ぐ切り離し、拠点`,
      `に割り当てられた一回限り転置表で五桁暗号群を解読した。電文は、対立局が冬季船団時刻表の締切前に正規のトリエステ測深値を得るため、六時間早く連絡箱を回収した実務的動機を裏付けていた。`,
    ],
  },
  plateCaptions: {
    'plate-01': { title: '図版I — ウィーン・リングシュトラーセ海図公文書館', caption: '杉材地図引き出し・真鍮製図器・1938年アドリア海銅版海図を収めた高解像度記録写真。' },
    'plate-02': { title: '図版II — トリエステ・モロ・アウダーチェの朝霧', caption: 'トリエステ港の係船柱と朝霧の沿岸汽船を捉えた高コントラスト銀塩モノクロ図版。' },
    'plate-03': { title: '図版III — バーゼル活字鋳造所の鉛母型', caption: '可動式鉛活字・真鍮マイクロメータ・銅製母型を撮影した4:3高解像度マクロ写真。' },
    'plate-04': { title: '図版IV — アルプス霧中のゴッタルド夜行急行', caption: 'リベット鉄骨ホーム屋根下の夜行急行を収め、暗部階調再現を検証する記録写真。' },
    'plate-05': { title: '図版V — バックラム装台帳・真鍮ルーペ・封蝋印', caption: '石板色布装台帳・折りたたみルーペ・八芒星封蝋を収めた1:1正方形記録写真。' },
  },
});

const ARABIC_PACK = buildCompactPack({
  code: 'ar',
  bcp47: 'ar-SA',
  direction: 'rtl',
  title: 'سجل خط الزوال',
  subtitle: 'وقائع خرائطية من الحرب الباردة ومختبر قياسي للصف الطباعي متعدد الصيغ',
  series: 'سلسلة دراسات أرشيف نورثبريدج · المجلد الأول',
  imprint: 'دار أرشيف نورثبريدج للنشر، زيورخ وفيينا',
  edition: 'الطبعة المرجعية لاختبار التحويل (RTF 1.9 / OOXML / ODF 1.3 / EPUB 3.0)',
  frontMatterLabel: 'المقدمة',
  frontMatterTitle: 'المذكرة التحريرية والتسلسل الزمني',
  frontMatterSubheading: 'موجز التحقق التحريري والطباعي متعدد الصيغ',
  frontMatterIntro:
    'هو مخطوط أدبي اختباري متكامل يتجاوز خمسين ألف كلمة صُمم لاختبار محركات التحويل بين صيغ RTF وDOCX وODT وHTML وMarkdown والنص العادي وEPUB 3.0 في تخطيط عربي كامل من اليمين إلى اليسار. يجمع كل فصل بين الدقة الزمنية والجداول المتداخلة والقوائم الرباعية والبرقيات المطبوعة والرسائل والصور الأرشيفية عالية الدقة والحواشي السفلية.',
  frontMatterRosterCaption: 'الجدول 0.1 — الشخصيات الرئيسية والعادات المرصودة ومحطات البداية',
  rosterHeaders: ['المكلف', 'الدور التحريري', 'العادة المسلكية المتعقبة', 'محطة البداية'],
  chapterWord: 'الفصل',
  appendixALabel: 'الملحق أ',
  appendixATitle: 'التسلسل الزمني الجامع ومصفوفة الجداول المتداخلة',
  appendixASubheading: 'أ.1 مصفوفة اختبار الجداول المتداخلة ودمج الخلايا',
  appendixAIntro:
    'يجمع هذا الملحق مفاتيح التشفير ونقاط التفتيش الحدودية والجداول الفرعية المتداخلة للتحقق من حفظ دمج الأعمدة والصفوف واتجاه القراءة من اليمين إلى اليسار عند التحويل إلى EPUB.',
  appendixATableCaption: 'الجدول أ.1 — المصفوفة الزمنية والرمزية للمحطات الاثنتي عشرة',
  appendixATableHeaders: ['المحطة', 'التوقيت (CET)', 'الوثيقة الرئيسية والتدقيق الفرعي', 'رمز التحقق'],
  appendixBLabel: 'الملحق ب',
  appendixBTitle: 'مختبر الطباعة وثنائيات الاتجاه والرموز الموسعة',
  appendixBSubheading: 'ب.1 اختبار تكديس التنسيقات النصية وتبديل الاتجاه',
  figurePrefix: 'لوحة',
  tablePrefix: 'جدول',
  footnotesHeading: 'حواشي الفصل',
  contentsHeading: 'الفهرس',
  reportClassEven: 'برقية أرشيفية · سري للغاية',
  reportClassOdd: 'اعتراض بريد · موثق',
  reportLabels: { from: 'من: ', to: 'إلى: ', subj: 'الموضوع: ', body: 'النص: ', redaction: 'حجب: ' },
  reportBodyTemplate: (t) =>
    `تأكد العبور (${t}). جرت مطابقة ثلاث طبعات نحاسية مع مسودة المسبك الأصلية. رُصد شذوذان في عمود السبر الرابع. يُحفظ الظرف المختوم حتى إتمام المطابقة.`,
  reportRedactionText: '[حُجب الاسم الحركي بموجب البروتوكول 7ب]',
  letterSalutation: (n) => `عزيزتي ${n}،`,
  letterPara1Parts: [
    'أكتب إليك بخط اليد قبل أن يغلق ساعي الليل حقيبة القماش، لأن مكتب البرق هنا يحتفظ بنسخة كربونية لكل برقية تجارية تتجاوز أربعين كلمة. لقد أكد فحص ',
    ' أسوأ مخاوفنا: شخص يملك حق الوصول إلى قوالب الطباعة الأصلية عدّل دليل خط الزوال قبل وصول الطبعة الساحلية إلى التجليد.',
  ],
  letterPara2Parts: [
    'احتفظي بالمفتاح النحاسي الثاني مخيطاً في بطانة معطفك ولا تثقي بأي جدول مواعيد يغفل توقف الجمارك عند الحدود. سألتقي بك في المحطة التالية المدرجة في ',
    ' فور الانتهاء من مطابقة ورقة التجربة الأخيرة.',
  ],
  letterSignoff: 'بأقصى درجات اليقظة،',
  listTitlePrefix: 'التسلسل الهرمي للتحقق التشغيلي',
  listLabels: {
    audit: 'التدقيق الأرشيفي الأولي',
    auditRest: (a) => `فحص السلامة المادية لوثيقة ${a} تحت إضاءة جانبية مائلة.`,
    paper: 'فحص الورق والعلامة المائية',
    paperRest: 'التحقق من ورق القطن بوزن 115 غ/م² وتباعد الخطوط السلسلية بمقدار 26.5 مم.',
    micro: 'التدقيق الطباعي الدقيق',
    microRest: 'مراجعة الوصلات الطباعية وضبط المسافات ومحاذاة الحروف الاستهلالية.',
    leaf: 'المستوى الرابع — نقطة التحقق النهائية',
    leafRest: 'تسجيل الفوارق بدقة ±0.05 نقطة واستبعاد أي ورقة تحمل نقاطاً فوتوغرافية.',
    cross: 'المستوى الرابع — المطابقة المزدوجة',
    crossRest: 'التحقق من تطابق الصفحات المتقابلة وموضع أرقام الصفحات في الهوامش الخارجية.',
    chrono: 'تدقيق المرساة الزمنية',
    chronoRest: (t) => `مطابقة مسار (${t}) مع الجدول الزمني الموحد.`,
    custody: 'بروتوكول تسليم العهدة',
    custodyRest: (l) => `تدوين الأسماء الحركية والحالة المادية ووزن الطرد المختوم قبل مغادرة ${l}.`,
    dual: 'التوقيع المزدوج الثابت',
    dualRest: (p, q) => `يوقّع كل من ${p} و${q} على النسختين بحبر لا يُمحى.`,
  },
  tableLabels: {
    caption: (n, l, s) => `الجدول ${n}.1 — مطابقة التوقيت والعبور والاتجاهات في ${l} (${s})`,
    headers: ['الرمز', 'الحدث التشغيلي والموقع', 'دليل التحقق والجدول الفرعي', 'الزمن / الفارق'],
    nestedCaption: 'جدول فرعي: انحراف الزوايا الدقيقة',
    nestedHeaders: ['المحور', 'الفارق (ثانية قوسية)'],
    primary: 'الفحص الأولي — ',
    examined: (a) => `فُحصت وثيقة ${a} وجرت مطابقة الختم الشاهد.`,
    witness: 'الشاهد الثانوي — ',
    confirmedPrefix: 'تأكدت مطابقة ',
    chainLines: 'تباعد الخطوط السلسلية',
    confirmedSuffix: ' وكثافة الحبر مع صحيفة المسبك الرابعة.',
    merged: 'ملخص الممر المدمج: ',
    onClock: 'مطابق للساعة',
  },
  quoteText:
    '«لا يختفي شيء بالكامل من مطبعة تُدار بإتقان. حتى عندما يُصهر القالب المعدني من جديد، يبقى أثره مقروءاً في دفتر استهلاك الحبر ووزن رزم الورق القطني المرطّب.»',
  quoteAttrPrefix: '— هامش منسوب إلى الدكتور توماس بيريك، صحيفة الجرد',
  footnoteLabels: {
    anchor: (r, d, l, t) => `مرساة الفصل ${r} الزمنية: ${d} · ${l}. العبور الموثق: ${t}.`,
    ref: (s, b) => `إحالة أرشيفية (${s}/${String(b + 1).padStart(2, '0')}): جرت المطابقة مع التسلسل الزمني الموحد بدقة ±دقيقتين.`,
    typo: 'ملاحظة طباعية: خط نصي بحجم 11 نقطة وتباعد أسطر 1.42× مع منع الأسطر اليتيمة.',
    custody: (a) => `سلسلة العهدة: الوثيقة (${a}) محفوظة دون تغيير منذ التسليم السابق.`,
    carto: 'ملاحظة الدقة الخرائطية: معامل الخطأ المثلثي σ = 0.018″ عبر ثلاث نقاط ثابتة (انظر الملحق أ).',
    teletype: (s) => `مصدر البرقية (${s}): أُرسلت عبر شريط بودو خماسي القنوات مع حفظ الخط الثابت العرض.`,
    table: (n) => `ملاحظة تدقيق الجدول ${n}.1: حاشية مثبّتة داخل خلية مدمجة لاختبار التحويل إلى EPUB.`,
    list: 'ملاحظة القوائم المخصصة: أربعة رموز يونيكود متمايزة (◆، ◇، ❧، ▸) عبر أربع درجات.',
    scene: (s, sc, f) => `تحقق تحريري (${s} · المشهد ${sc}): مطابقة كاملة مع الصحيفة ${f}.`,
    appA: 'حاشية الملحق أ داخل جدول متداخل: تحقق من عمل رابط العودة ثنائي الاتجاه في قارئ الكتب.',
  },
  sceneSubheadings: [
    'أصل الأرشيف وفحص الورق الجنائي',
    'جدول القطارات ومطابقة الحدود',
    'تدقيق طبعات مسبك الحروف',
    'ترددات التشفير وترحيل البرقيات',
    'تسليم العهدة ومراقبة الممرات',
    'الهوامش المخطوطة واستمرارية السلوك',
    'مقارنة تجارب الطبع في المطبعة',
    'الرسالة الليلية وسجل المحطة',
    'التثليث الخرائطي لخطوط السمت',
    'فحص الخياطة والعلامات المائية',
    'تفاوت وزن الحقيبة الدبلوماسية',
    'الجرد الختامي للمحطة قبل المغادرة',
  ],
  chapters: [
    { title: 'جرد الألواح النحاسية في رينغشتراسه', dateline: 'الأربعاء، 14 نوفمبر 1962 · 07:15 بتوقيت وسط أوروبا', location: 'فيينا، الحي الأول', artifact: 'اللوح النحاسي المحفور عام 1938 لأعماق شمال الأدرياتيكي', transitDetail: 'القطار السريع 412 المغادر من المحطة الجنوبية 11:05 (4 ساعات و35 دقيقة إلى غراتس)', leadIn: 'قبل أن يعبر الترام', openingRest: 'الصباحي القضبان المكسوة بالصقيع على امتداد رينغشتراسه، فتح هنريك ليندولم خزانة الخرائط المصنوعة من خشب الأرز وتأكد من أن الختم النحاسي على الدرج الرابع عشر قد أُدير بمقدار ربع ملليمتر.' },
    { title: 'بيانات الشحن في محطة غراتس الفرعية', dateline: 'الأربعاء، 14 نوفمبر 1962 · 15:40 بتوقيت وسط أوروبا', location: 'غراتس، مستودع وادي مور', artifact: 'بوليصة شحن مختومة بالشمع تحمل وزنين فارغين متعارضين', transitDetail: 'قطار البضائع الليلي 88 عبر نقطة حدود شبيلفيلد (توقف جمركي 52 دقيقة)', leadIn: 'انهمر المطر فوق السقف', openingRest: 'الحديدي للرصيف الثاني في ستائر متصلة بينما وضع المفتش إميل فارغا النسخة الكربونية بجانب فرجار نحاسي وأشار بصمت إلى عمود الكيلوغرامات المعدّل.' },
    { title: 'قياسات الأعماق قبالة مولو أوداتشي', dateline: 'الخميس، 15 نوفمبر 1962 · 06:15 بتوقيت وسط أوروبا', location: 'ترييستي، قطاع الميناء الحر', artifact: 'تقويم المد والجزر المجوّف والمجلّد بقماش أردوازي', transitDetail: 'الباخرة الساحلية سان ماركو الواصلة إلى الرصيف 4 الساعة 06:00؛ الجمارك 25 دقيقة', leadIn: 'انساب الضباب الملحي بين', openingRest: 'أعمدة الربط الحجرية في مولو أوداتشي فيما أحصت مارتا كوفاتش أربع صفارات طويلة من زورق الجمارك مؤكدة تأخر الإذن البحري ثماني عشرة دقيقة بالضبط.' },
    { title: 'النسخة الفوتوغرافية المستبدلة في البندقية', dateline: 'الخميس، 15 نوفمبر 1962 · 19:30 بتوقيت وسط أوروبا', location: 'البندقية، ورشة تجليد دورسودورو', artifact: 'طبعة بروميد تلامسية مقصوصة أضيق بثلاث نقاط من حاشية الكتان', transitDetail: 'قطار رابيدو 19 المباشر من ترييستي إلى سانتا لوتشيا (ساعتان و8 دقائق)', leadIn: 'تحت ضوء الأمان الكهرماني', openingRest: 'في ورشة دورسودورو، أمال الدكتور توماس بيريك الصحيفتين بزاوية خمس عشرة درجة حتى فضحت خطوط ورق القطن أيهما طُبع من النحاس وأيهما صُوّر.' },
    { title: 'قطار النوم الليلي عبر ممر غوتهارد', dateline: 'الجمعة، 16 نوفمبر 1962 · 02:10 بتوقيت وسط أوروبا', location: 'الممر الحديدي كياسو–أيرولو', artifact: 'إيصال عربة طعام مثقوب بأربعة أرقام لمناطق السكك الحديدية', transitDetail: 'قطار غوتهارد الليلي السريع (ميلانو–زيورخ)، عبور النفق 14 دقيقة', leadIn: 'عند توقف الجمارك السويسرية', openingRest: 'في كياسو، أبقى هنريك ليندولم كفه اليسرى منبسطة فوق قفل الحقيبة النحاسي، وهي العادة الهادئة التي كان زملاؤه يعرفون بها أنه يحصي الخطوات في الممر المظلم.' },
    { title: 'سجل الخزائن الآمنة في بانهوفشتراسه', dateline: 'الجمعة، 16 نوفمبر 1962 · 09:05 بتوقيت وسط أوروبا', location: 'زيورخ، ملحق الخزائن الثالث', artifact: 'سجل العهدة ذو المفتاحين لشهري أكتوبر ونوفمبر 1962', transitDetail: 'الوصول إلى محطة زيورخ 08:20؛ سير على الأقدام 18 دقيقة', leadIn: 'فاحت في ملحق الخزائن', openingRest: 'رائحة نشارة الأرز الجافة والزيت المعدني حين فتحت نادين أوريل الصفحة الرابعة والتسعين وتتبعت توقيعاً كُتب قبل وصول صاحبه بست وثلاثين ساعة.' },
    { title: 'ترددات البرق فوق برن', dateline: 'السبت، 17 نوفمبر 1962 · 14:20 بتوقيت وسط أوروبا', location: 'برن، مقسم البرق الاتحادي', artifact: 'شريط بودو مثقوب بخمس قنوات موصول عند الإطار 118', transitDetail: 'القطار السريع زيورخ–برن (ساعة و28 دقيقة)؛ الترام 9 إلى هيلفيتيا بلاتز', leadIn: 'داخل المقصورة الصوتية المعزولة', openingRest: 'في المقسم الاتحادي، مرّرت مارتا كوفاتش الشريط الورقي العاجي عبر القارئ اليدوي وحددت الثانية الدقيقة لانخفاض التردد بمقدار ستة كيلوسيكل.' },
    { title: 'معدن الحروف في مسبك بازل', dateline: 'الأحد، 18 نوفمبر 1962 · 10:45 بتوقيت وسط أوروبا', location: 'بازل، حي المطابع في كلاينبازل', artifact: 'مسودة طباعية مسحوبة من قوالب غاراموند غير متجانسة بحجم 11 نقطة', transitDetail: 'قطار برن–بازل السريع (ساعة و12 دقيقة)؛ عبّارة الراين 6 دقائق', leadIn: 'بردت سبائك الرصاص والأنتيمون', openingRest: 'في قوالب فضية ضيقة على منضدة السبك بينما كبّر الدكتور توماس بيريك حرفاً مائلاً في جدول الأعماق المزوّر مؤكداً صبّه في لايبزيغ لا في بازل.' },
    { title: 'الحقيبة الدبلوماسية في جنيف', dateline: 'الاثنين، 19 نوفمبر 1962 · 08:30 بتوقيت وسط أوروبا', location: 'جنيف، رصيف مون بلان', artifact: 'كيس بريد من القماش يحمل ختمه الرصاصي علامة مسبك مقلوبة', transitDetail: 'القطار المباشر بازل–جنيف عبر بييل (ساعتان و54 دقيقة)', leadIn: 'تصاعد الضباب من بحيرة', openingRest: 'جنيف في شرائط شفافة بطيئة فيما قارنت نادين أوريل الختم الرصاصي لحقيبة فيينا بطبعة القالب النحاسي المسجلة في الوزارة قبل أحد عشر شهراً.' },
    { title: 'منعطفات الألب فوق إنسبروك', dateline: 'الاثنين، 19 نوفمبر 1962 · 21:15 بتوقيت وسط أوروبا', location: 'إنسبروك، طريق ممر برينر', artifact: 'خريطة تضاريس مبطنة بالكتان محزوزة على خط 1400 متر', transitDetail: 'قطار أرلبرغ السريع زيورخ–إنسبروك (3 ساعات و55 دقيقة)؛ تفتيش السلاسل 18 دقيقة', leadIn: 'تراكم الثلج فوق عوازل', openingRest: 'الهاتف أعلى ممر برينر بينما راجع هنريك ليندولم عداد المسافة أمام جدول مواعيده الجيبي حاسباً استحالة وصول سيارة البريد من بولزانو قبل العاشرة ليلاً.' },
    { title: 'تدقيق رصيف براغ النهري', dateline: 'الثلاثاء، 20 نوفمبر 1962 · 13:50 بتوقيت وسط أوروبا', location: 'براغ، ملحق أرشيف فلتافا', artifact: 'العمود الثالث المفقود من سجل تثليث الدانوب', transitDetail: 'رحلة القطار سالزبورغ–لينتس–بوديوفيتسه (6 ساعات و40 دقيقة مع الجوازات)', leadIn: 'دفعت الصنادل النهرية كتل', openingRest: 'الجليد الرمادي تحت دعائم الحجر في نهر فلتافا حين طبّقت مارتا كوفاتش ورقة الشفّاف فوق سجل الفيضانات البلدي فانطبقت ثلاث نقاط تثليث مفقودة على استقامة واحدة.' },
    { title: 'المطابقة الختامية عند خط القطاع في برلين', dateline: 'الأربعاء، 21 نوفمبر 1962 · 22:50 بتوقيت وسط أوروبا', location: 'برلين، معبر القطاع تشارلي', artifact: 'المجلد الرئيسي الجامع بين اللوح النحاسي والمسودة وسجل التشفير', transitDetail: 'بريد الممر الليلي براغ–درسدن–برلين (7 ساعات و15 دقيقة؛ تفتيشان)', leadIn: 'رسمت مصابيح القوس الكهربائي', openingRest: 'خطوطاً هندسية حادة فوق حجارة الرصف المبللة حين أغلق هنريك ليندولم السجل المجلّد بالقماش، موقناً أن كل زاوية وكل نافذة عبور باتت تخضع لساعة واحدة متصلة.' },
  ],
  proseTemplates: {
    beat1a: (p, q, loc, _tr, art) => [
      `بسط ${p} ورقة المسح الشفافة على منضدة البلوط في ${loc} وثبّت زواياها بأربعة أثقال نحاسية أسطوانية كي لا يلتف الكتان بفعل الرطوبة. وكل علامة بالقلم الرصاص على الهامش كانت تطابق وصولاً موثقاً ضمن `,
      ` دون ترك ساعة واحدة غير محسوبة بين نقاط الحدود.`,
      ` وفي الجهة المقابلة قارنت ${q} مقياس خط الزوال المحفور بوثيقة ${art}، فتبين أن إزاحة مقصودة بمقدار أربع ثوانٍ قوسية تحرف قياسات المرسى بأكثر من تسعين متراً.`,
    ],
    beat1b: (p, q, _st) => [
      `قالت ${q} بهدوء وهي تنقر بطرف مسطرة العظم على رقم الصفحة اليمنى: «الخصم الذي يستبدل خريطة كاملة يثير الريبة فوراً؛ الأذكى أن يحافظ على الطباعة ويحرف عموداً واحداً من الأعماق.» دوّن ${p} الفارق تحت الرمز `,
      ` وشطب الفرضية السابقة بوصفها `,
      `تشويشاً غير موثق في الممر`,
      ` وأثبت القراءة البارومترية المؤكدة من المحطة `,
    ],
    beat2a: (p, loc) => [
      `لم يستند قيد السجل إلى الحدس أو الإشاعات؛ فكل استنتاج يجب أن يستند إلى أثر مادي موثق على الصفحة. وفي الدرج السفلي بمكتب `,
      ` وُجدت ثلاثة إيصالات مختومة وورقة شفافة تحصي عدد السحبات المطبعية، فكشفت مطابقة ${p} عن مسودتين غير مقيدتين قبل الساعة `,
    ],
    beat2b: (q, _loc) => [
      `عقب تدقيق التجليد راجعت ${q} مصفوفة المعرفة التي تحدد المحطات المستلمة لجدول الترددات المعدّل. ولم يكن سوى موظفين اثنين في `,
      ` يملكان مفتاح درج الشيفرات، مما أثبت أن التعديل صدر من داخل المكتب الإقليمي نفسه.`,
    ],
    beat3a: (p, loc, art) =>
      `خلف نوافذ الأرشيف في ${loc} هبط الشفق فوق الأفاريز الحجرية. حزم ${p} العدسة النحاسية القابلة للطي وعودين من شمع الختم و${art} داخل الحافظة المشمعة بعد مطابقة كل قطعة مع جرد التسليم.`,
    beat3b: (p, q) => [
      `قبل المغادرة كتب ${p} بطاقة تأكيد موجزة بأحرف مطبعية واضحة ودسّها خلف بطانة جدول القطارات، حتى إذا وصلت ${q} قبل الفجر تأكدت من ثبات المرسل الاحتياطي على التردد `,
      ` بسقف توهين قدره `,
      ` مع اشتراط التوقيع المزدوج عند كل معبر حدودي.`,
    ],
    beat4a: (q) => [
      `في القراءة الثانية لأرشيف المراسلات لاحظت ${q} عادة دقيقة لدى الكاتب: كلما عبرت شحنة حدوداً ألبية استبدل الأرقام الرومانية بأرقام عربية مسطّرة (`,
      `) ووضع خطاً منقطاً تحت ختم الجمارك، وهي البصمة السلوكية نفسها التي ظهرت في سجل ميناء ترييستي.`,
    ],
    beat4b: (p, q) =>
      `أشار ${p} وهو يدفع العدسة نحو ${q}: «تأمّلي التباعد المحيط بشرطة الاعتراض؛ ففي طبعات فيينا الأصلية يحافظ المنضد على مسافات دقيقة منتظمة بينما تفضح الأوراق المزورة فجوات غير متزنة.»`,
    exp1: (p, loc, roman, s, idx, _art, _tr) => [
      `في جولة التدقيق ${roman}.${s + 1}.${idx + 1} ضبط ${p} الفرجار الدقيق على أربعة عشر ملليمتراً تماماً وتتبع خطوط الساحل المحفوظة في ${loc}. أظهر كل خط زوال ثالث نتوءاً مزدوجاً دقيقاً يكشف تعجّل النقاش في حفر النحاس. وبجانب العدسة استقرت `,
      ` التي ما زالت حافتها تحمل أثر الجرافيت. وبمقابلة إذن الحبر مع سجل جمارك `,
      ` تبيّن أن نافذة زمنية لا تتجاوز تسعين دقيقة فقط أتاحت ترطيب المسودة المزورة وسحبها وتجفيفها قبل الفحص الحدودي.`,
    ],
    exp2: (q, s, _st) => [
      `انحنت ${q} تحت المصباح الأخضر لمراجعة العمود ${s + 2} من سجل المحطة. وبخلاف المطبوعات التجارية السطحية، حافظت هذه الورقة بدقة على نسب `,
      `الحرف الكلاسيكي بحجم 11 نقطة`,
      ` وتوازن الهوامش المتقابلة وخطوط الحواشي الرقيقة. ومع ذلك التقطت العين الخبيرة ميلاً زائداً بمقدار درجتين في أحد الحروف المائلة، فدوّنت ${q} رمز التثبت `,
      ` في دفتر المسبك قبل إغلاقه.`,
    ],
    exp3: (p, loc) => [
      `خارج العقود الحجرية في ${loc} خفتت حركة المساء إلا من مرور ترام متقطع وخطى الحرس الليلي. وفي قاعة المطالعة الهادئة بقيت القاعدة صارمة: لا يُبنى قرار إلا على وثيقة مثبتة أو مشاهدة مباشرة. وهكذا لم يحسم ${p} الأمر إلا بعد وصول النسخة الكربونية الثالثة التي كشفت أن فاصلة ممحوة حوّلت `,
      ` إلى `,
      ` لإخفاء وزن لوحين نحاسيين داخل شحنة عادية من التقاويم البلدية.`,
    ],
    exp4: (q, loc) =>
      `على امتداد الممر الأوروبي الأوسط عقّد طقس الشتاء جداول الرحلات دون أن يبرر أي خلل في الحساب الزمني. فكل ساعٍ يغادر ${loc} بالقطار المبكر يواجه فحص الجوازات وتبديل القاطرة وأربعين دقيقة للتخليص الجمركي. رسمت ${q} كل مرحلة على ورق مسطّر لتتطابق الفصول المتوازية بدقة ربع الساعة على ساعة واحدة.`,
    exp5: (p, folio) => [
      `في هامش الصحيفة ${folio} اكتشف ${p} علامة هندسية دقيقة — نجمة بوصلة ثمانية الرؤوس تحيط بمعيّن أسود — مطبوعة بحبر نيلي خارج حد الهامش. وبدلاً من عدّها زخرفة عابرة قاس قطرها (`,
      `) وسجّل الثلمة الدقيقة في الشعاع الشمالي الشرقي ضمن `,
      `سجل القرائن المادية المستمرة.`,
    ],
    exp6: (q, _st) => [
      `عند الدقيقة العشرين بعد تمام الساعة دوّى جهاز التلبرنتر في الكوة دافعاً شريطاً ورقياً ضيقاً إلى الدرج الخشبي. قطعت ${q} الشريط بانتظام وفكّت مجموعات الأرقام الخماسية بجدول المحطة `,
      `، فأكدت البرقية أن المكتب المنافس أفرغ نقطة البريد الميتة قبل ست ساعات بدافع لوجستي محض للحصول على قياسات ترييستي الحقيقية قبل إغلاق جدول القوافل الشتوي.`,
    ],
  },
  plateCaptions: {
    'plate-01': { title: 'اللوحة الأولى — أرشيف الخرائط في رينغشتراسه، فيينا', caption: 'صورة أرشيفية عالية الدقة لأدراج خرائط الأرز والفرجار النحاسي واللوح النحاسي لشمال الأدرياتيكي لعام 1938.' },
    'plate-02': { title: 'اللوحة الثانية — ضباب الصباح على رصيف مولو أوداتشي، ترييستي', caption: 'صورة فضية أحادية اللون عالية التباين لأعمدة الربط الحجرية وباخرة ساحلية وسط ضباب البحر.' },
    'plate-03': { title: 'اللوحة الثالثة — قوالب الحروف الرصاصية في مسبك بازل', caption: 'صورة وثائقية مقربة بنسبة 4:3 لحروف الرصاص المتحركة وميكرومتر نحاسي وقالب نحاسي محفور.' },
    'plate-04': { title: 'اللوحة الرابعة — قطار غوتهارد الليلي وسط ضباب الألب', caption: 'صورة ليلية للقطار السريع تحت السقف الحديدي المرصّع لاختبار حفظ تفاصيل الظلال العميقة.' },
    'plate-05': { title: 'اللوحة الخامسة — السجل المجلّد والعدسة النحاسية وختم الشمع', caption: 'لقطة أرشيفية مربعة 1:1 للسجل الأردوازي والعدسة القابلة للطي وختم نجمة البوصلة القرمزي.' },
  },
});

const RUSSIAN_PACK = buildCompactPack({
  code: 'ru',
  bcp47: 'ru-RU',
  direction: 'ltr',
  title: 'Книга меридиана',
  subtitle: 'Картографическая хроника холодной войны и полиформатный типографский эталон',
  series: 'Серия архивных монографий Нортбридж · Том I',
  imprint: 'Архивное издательство Нортбридж, Цюрих и Вена',
  edition: 'Эталонное тестовое издание (RTF 1.9 / OOXML / ODF 1.3 / EPUB 3.0)',
  frontMatterLabel: 'Введение',
  frontMatterTitle: 'Редакционная справка и хронология',
  frontMatterSubheading: 'Редакционная программа полиформатной проверки',
  frontMatterIntro:
    '— полномасштабная литературная тестовая рукопись объёмом свыше 50 000 слов, созданная для строгой проверки конвертеров RTF, DOCX, ODT, HTML, Markdown, простого текста и EPUB 3.0 на кириллическом материале. Каждая глава объединяет хронологическую точность, вложенные таблицы, четырёхуровневые списки, телетайпные сводки, письма, архивные фотографии высокого разрешения и двунаправленные сноски.',
  frontMatterRosterCaption: 'Таблица 0.1 — Главные действующие лица, приметы и исходные станции',
  rosterHeaders: ['Сотрудник', 'Редакционная роль', 'Прослеживаемая привычка', 'Исходная станция'],
  chapterWord: 'Глава',
  appendixALabel: 'Приложение A',
  appendixATitle: 'Сводная хронология и матрица вложенных таблиц',
  appendixASubheading: 'A.1 Стресс-матрица вложенных таблиц и объединённых ячеек',
  appendixAIntro:
    'В этом приложении сведены шифровальные ключи, пограничные железнодорожные пункты и вложенные подтаблицы для проверки сохранности горизонтальных и вертикальных объединений ячеек при конвертации в EPUB.',
  appendixATableCaption: 'Таблица A.1 — Сводная хронологическая и шифровальная матрица двенадцати станций',
  appendixATableHeaders: ['Станция', 'Отметка времени (CET)', 'Основной документ и подтаблица', 'Контрольная сумма'],
  appendixBLabel: 'Приложение B',
  appendixBTitle: 'Типографика, суррогатные пары Юникода и паритет',
  appendixBSubheading: 'B.1 Испытательный стенд строчных начертаний и многоязычной кодировки',
  figurePrefix: 'Иллюстрация',
  tablePrefix: 'Таблица',
  footnotesHeading: 'Примечания к главе',
  contentsHeading: 'Оглавление',
  reportClassEven: 'АРХИВНЫЙ ТЕЛЕТАЙП · ДЛЯ СЛУЖЕБНОГО ПОЛЬЗОВАНИЯ',
  reportClassOdd: 'ПЕРЕХВАТ КУРЬЕРА · ПОДТВЕРЖДЕНО',
  reportLabels: { from: 'ОТ:    ', to: 'КОМУ:  ', subj: 'ТЕМА:  ', body: 'ТЕКСТ: ', redaction: 'КУПЮРА: ' },
  reportBodyTemplate: (t) =>
    `ТРАНЗИТ ПОДТВЕРЖДЁН (${t}). ТРИ МЕДНЫХ ОТТИСКА СВЕРЕНЫ С ЭТАЛОННЫМ ЛИСТОМ СЛОВОЛИТНИ. ВЫЯВЛЕНЫ ДВЕ АНОМАЛИИ В ГРАФЕ ПРОМЕРОВ IV. СОХРАНЯТЬ ОПЕЧАТАННЫЙ КОНВЕРТ ДО ОКОНЧАТЕЛЬНОЙ СВЕРКИ.`,
  reportRedactionText: '[ПСЕВДОНИМ КУРЬЕРА ИЗЪЯТ ПО ПРОТОКОЛУ 7Б]',
  letterSalutation: (n) => `Дорогая ${n},`,
  letterPara1Parts: [
    'Пишу от руки, пока ночной курьер не закрыл брезентовую почтовую сумку: местный телеграф хранит копирку каждой коммерческой депеши длиннее сорока слов. Осмотр документа «',
    '» подтвердил наши худшие опасения: человек с доступом к подлинным матрицам изменил легенду меридиана до переплёта прибрежного тиража.',
  ],
  letterPara2Parts: [
    'Храни второй латунный ключ вшитым в подкладку пальто и не доверяй расписанию, где опущена таможенная стоянка на границе. Я встречу тебя на следующей станции по списку «',
    '» сразу после сверки последнего корректурного листа.',
  ],
  letterSignoff: 'С неизменной осторожностью,',
  listTitlePrefix: 'Иерархия оперативной проверки',
  listLabels: {
    audit: 'Первичная архивная сверка',
    auditRest: (a) => `Проверить физическую сохранность документа (${a}) в косом свете.`,
    paper: 'Экспертиза бумаги и водяных знаков',
    paperRest: 'Подтвердить тряпичную бумагу 115 г/м² с шагом понтюзо 26,5 мм.',
    micro: 'Микротипографский контроль',
    microRest: 'Проверить лигатуры (ﬁ, ﬂ, ﬃ), кернинг и посадку буквиц по базовой линии.',
    leaf: 'Конечный узел четвёртого уровня',
    leafRest: 'Фиксировать расхождения с шагом ±0,05 пт; отбраковывать растровые отпечатки.',
    cross: 'Перекрёстная проверка четвёртого уровня',
    crossRest: 'Сверить приводку лицевой и оборотной полос и вынос колонцифр.',
    chrono: 'Проверка хронологического якоря',
    chronoRest: (t) => `Сверить маршрут (${t}) по единому расписанию.`,
    custody: 'Протокол передачи хранения',
    custodyRest: (l) => `Зафиксировать действующие псевдонимы, состояние и вес пакета перед выездом из пункта ${l}.`,
    dual: 'Двойная подпись несмываемыми чернилами',
    dualRest: (p, q) => `${p} и ${q} заверяют дубликаты квитанций железо-галловыми чернилами.`,
  },
  tableLabels: {
    caption: (n, l, s) => `Таблица ${n}.1 — Сверка хронологии, транзита и пеленгов: ${l} (${s})`,
    headers: ['Индекс', 'Событие и пункт', 'Доказательная база и подтаблица', 'Время / Отклонение'],
    nestedCaption: 'Подтаблица: Микроотклонения пеленга',
    nestedHeaders: ['Ось', 'Дельта (угл. сек.)'],
    primary: 'Первичный осмотр — ',
    examined: (a) => `Изучен документ (${a}); свидетельская пломба подтверждена.`,
    witness: 'Второй свидетель — ',
    confirmedPrefix: 'Подтверждены ',
    chainLines: 'интервалы понтюзо',
    confirmedSuffix: ' и плотность краски по эталонному листу IV.',
    merged: 'Объединённая сводка коридора: ',
    onClock: 'ПО ЧАСАМ',
  },
  quoteText:
    '«В образцово поставленной типографии ничто не исчезает бесследно. Даже если набор рассыпан и переплавлен в котле, его отпечаток навсегда остаётся в книге расхода краски и в весе увлажнённых стоп тряпичной бумаги.»',
  quoteAttrPrefix: '— Маргиналия доктора Томаса Берека, инвентарный лист',
  footnoteLabels: {
    anchor: (r, d, l, t) => `Хронологический якорь главы ${r}: ${d} · ${l}. Проверенный транзит: ${t}.`,
    ref: (s, b) => `Архивная ссылка (${s}/${String(b + 1).padStart(2, '0')}): сверена с Единой хронологией Нортбридж с точностью ±2 мин.`,
    typo: 'Типографская заметка: антиква 11 пт, интерлиньяж 1,42× и строгий запрет висячих строк.',
    custody: (a) => `Цепь хранения: объект (${a}) сохранён без изменений с момента прошлой передачи.`,
    carto: 'Точность триангуляции: остаточная невязка σ = 0,018″ по трём реперам (см. Приложение A).',
    teletype: (s) => `Источник телетайпа (${s}): пятиканальная лента Бодо; моноширинное оформление сохранено.`,
    table: (n) => `Примечание таблицы ${n}.1: сноска закреплена в объединённой ячейке для проверки EPUB-конвертации.`,
    list: 'Заметка о маркерах: четыре различных глифа Юникода (◆, ◇, ❧, ▸) на четырёх уровнях вложенности.',
    scene: (s, sc, f) => `Редакционная сверка (${s} · Сцена ${sc}): подтверждена по листу ${f}.`,
    appA: 'Сноска Приложения A внутри вложенной таблицы: проверьте двунаправленный переход в вашей читалке EPUB.',
  },
  sceneSubheadings: [
    'Архивное происхождение и экспертиза бумаги',
    'Железнодорожный график и пограничная сверка',
    'Аудит оттисков словолитни',
    'Шифровальные частоты и телеграфные реле',
    'Передача хранения и наблюдение в коридоре',
    'Пометки на полях и поведенческая преемственность',
    'Сравнение типографских гранок',
    'Ночная депеша и станционный журнал',
    'Картографическая триангуляция пеленгов',
    'Переплётный шов и осмотр филиграней',
    'Расхождение веса дипломатической почты',
    'Итоговый подсчёт перед отправлением',
  ],
  chapters: [
    { title: 'Опись медных досок на Рингштрассе', dateline: 'Среда, 14 ноября 1962 · 07:15 CET', location: 'Вена, Первый округ', artifact: 'гравированная батиметрическая доска Верхней Адриатики 1938 года', transitDetail: 'Скорый поезд 412 с Южного вокзала в 11:05 CET (4 ч 35 мин до Граца)', leadIn: 'Прежде чем утренний', openingRest: 'трамвай прозвенел по покрытым инеем рельсам Рингштрассе, Хенрик Линдхольм отпер кедровый шкаф для карт и убедился, что латунная пломба четырнадцатого ящика повёрнута на четверть миллиметра.' },
    { title: 'Накладные товарной ветки Граца', dateline: 'Среда, 14 ноября 1962 · 15:40 CET', location: 'Грац, Склад долины Мур', artifact: 'сургучная товарная накладная с двумя противоречивыми значениями тары', transitDetail: 'Ночной товарный 88 через пограничный пункт Шпильфельд (стоянка 52 мин)', leadIn: 'Дождь бил по', openingRest: 'железному навесу второй платформы ровными отвесными струями, пока инспектор Эмиль Варга клал копирку рядом с латунным штангенциркулем и молча указывал на исправленный столбец килограммов.' },
    { title: 'Промеры у мола Аудаче', dateline: 'Четверг, 15 ноября 1962 · 06:15 CET', location: 'Триест, Свободный порт', artifact: 'выдолбленный адмиралтейский альманах приливов в аспидном коленкоре', transitDetail: 'Каботажный пароход «Сан-Марко», причал 4 в 06:00 CET; таможня 25 мин', leadIn: 'Солёный туман стелился', openingRest: 'между каменными кнехтами мола Аудаче, пока Марта Ковач отсчитывала четыре протяжных гудка таможенного катера, подтверждая точную восемнадцатиминутную задержку.' },
    { title: 'Фотокопия взамен оригинала в Венеции', dateline: 'Четверг, 15 ноября 1962 · 19:30 CET', location: 'Венеция, Переплётная Дорсодуро', artifact: 'бромосеребряный контактный отпечаток, обрезанный на три пункта уже фальца', transitDetail: 'Прямой «Рапидо 19» Триест — Венеция Санта-Лючия (2 ч 08 мин)', leadIn: 'Под янтарным фонарём', openingRest: 'мастерской Дорсодуро доктор Томас Берек наклонил оба листа под углом пятнадцать градусов, пока тонкие линии понтюзо на тряпичной бумаге не выдали фотокопию.' },
    { title: 'Ночной спальный вагон через Сен-Готард', dateline: 'Пятница, 16 ноября 1962 · 02:10 CET', location: 'Железнодорожный коридор Кьяссо — Айроло', artifact: 'пробитая квитанция вагона-ресторана с четырьмя цифрами тарифных зон', transitDetail: 'Ночной экспресс Сен-Готард (Милан — Цюрих), тоннель 15 км за 14 мин', leadIn: 'На швейцарской таможенной', openingRest: 'стоянке в Кьяссо Хенрик Линдхольм держал левую ладонь ровно на латунной застёжке саквояжа — спокойная привычка, по которой коллеги безошибочно узнавали, что он считает шаги в тёмном коридоре.' },
    { title: 'Книга сейфов на Банхофштрассе', dateline: 'Пятница, 16 ноября 1962 · 09:05 CET', location: 'Цюрих, Третий флигель хранилища', artifact: 'журнал двойного ключа за октябрь — ноябрь 1962 года', transitDetail: 'Прибытие Цюрих Главный 08:20 CET; пеший переход 18 минут', leadIn: 'В третьем флигеле', openingRest: 'хранилища пахло сухой кедровой стружкой и минеральным маслом, когда Надин Орель открыла девяносто четвёртый лист и указала на подпись, поставленную за тридцать шесть часов до прибытия.' },
    { title: 'Телеграфные частоты над Берном', dateline: 'Суббота, 17 ноября 1962 · 14:20 CET', location: 'Берн, Федеральный телеграфный узел', artifact: 'пятидорожечная перфолента Бодо со склейкой на сто восемнадцатом кадре', transitDetail: 'Экспресс Цюрих — Берн (1 ч 28 мин); трамвай 9 до Хельвециаплац', leadIn: 'Внутри звукоизолированной кабины', openingRest: 'федерального узла Марта Ковач протянула бумажную ленту цвета слоновой кости через ручной считыватель и отметила секунду сдвига несущей на шесть килогерц.' },
    { title: 'Гарт в Базельской словолитне', dateline: 'Воскресенье, 18 ноября 1962 · 10:45 CET', location: 'Базель, Типографский квартал Кляйнбазель', artifact: 'гранка, оттиснутая с разнородных матриц Гарамона 11-го кегля', transitDetail: 'Экспресс SBB Берн — Базель (1 ч 12 мин); паром через Рейн 6 мин', leadIn: 'Сурьмянистый свинец остывал', openingRest: 'узкими серебристыми слитками вдоль отливного верстака, пока доктор Томас Берек под лупой выявлял курсивную строчную g из лейпцигской матрицы.' },
    { title: 'Дипломатическая почта в Женеве', dateline: 'Понедельник, 19 ноября 1962 · 08:30 CET', location: 'Женева, Набережная Монблан', artifact: 'парусиновый почтовый мешок со свинцовой пломбой с перевёрнутым клеймом', transitDetail: 'Прямой поезд Базель — Женева через Биль (2 ч 54 мин)', leadIn: 'Туман поднимался над', openingRest: 'Женевским озером медленными полупрозрачными полосами, пока Надин Орель сверяла свинцовую пломбу венской почты с образцом, внесённым в реестр одиннадцать месяцев назад.' },
    { title: 'Альпийский серпантин над Инсбруком', dateline: 'Понедельник, 19 ноября 1962 · 21:15 CET', location: 'Инсбрук, Подъём к Бреннеру', artifact: 'наклеенная на полотно карта высот с насечкой по изобаре 1400 метров', transitDetail: 'Арльберг-экспресс Цюрих — Инсбрук (3 ч 55 мин); контроль цепей 18 мин', leadIn: 'Снег ложился на', openingRest: 'телефонные изоляторы над подъёмом к Бреннеру, пока Хенрик Линдхольм сверял одометр с карманным расписанием, высчитывая невозможность раннего прибытия машины из Больцано.' },
    { title: 'Ревизия на пражской набережной', dateline: 'Вторник, 20 ноября 1962 · 13:50 CET', location: 'Прага, Архивный флигель у Влтавы', artifact: 'недостающий третий столбец дунайской книги триангуляции', transitDetail: 'Железнодорожный переход Зальцбург — Линц — Ческе-Будеёвице (6 ч 40 мин)', leadIn: 'Речные баржи толкали', openingRest: 'серые льдины мимо каменных быков Влтавы, когда Марта Ковач наложила прозрачную кальку на городской журнал паводков и увидела, как три пропавшие точки встали в одну линию.' },
    { title: 'Сверка на берлинской линии сектора', dateline: 'Среда, 21 ноября 1962 · 22:50 CET', location: 'Берлин, Контрольный пункт Чарли', artifact: 'сводный фолиант, объединивший медную доску, гранку и шифровальный журнал', transitDetail: 'Ночной коридорный курьер Прага — Дрезден — Берлин (7 ч 15 мин; два досмотра)', leadIn: 'Дуговые фонари чертили', openingRest: 'резкую геометрию на мокрой брусчатке перехода, когда Хенрик Линдхольм закрыл коленкоровый том, зная, что каждый пеленг и каждый интервал пути теперь подчинены единым часам.' },
  ],
  proseTemplates: {
    beat1a: (p, q, loc, _tr, art) => [
      `${p} развернул полупрозрачный съёмочный лист на дубовом чертёжном столе в пункте ${loc}, прижав углы четырьмя цилиндрическими латунными грузами, чтобы влажный воздух не скрутил полотняную подклейку. Каждая карандашная метка на левом поле точно соответствовала рейсу из `,
      `, не оставляя ни единого неучтённого часа между пограничными постами.`,
      ` Напротив ${q} сверила гравированную шкалу меридиана с документом (${art}) и отметила, что преднамеренный сдвиг всего на четыре угловые секунды смещал промеры якорной стоянки более чем на девяносто метров.`,
    ],
    beat1b: (p, q, _st) => [
      `«Противник, подменяющий всю карту целиком, немедленно вызывает подозрение», — негромко заметила ${q}, постукивая костяной гладилкой по нечётной странице. «Гораздо чище сохранить типографику и исказить одну графу глубин.» ${p} внёс расхождение под индексом `,
      `, перечеркнул прежнюю догадку как `,
      `неподтверждённый шум коридора`,
      ` и зафиксировал подтверждённое показание барометра станции `,
    ],
    beat2a: (p, loc) => [
      `Запись в книге не опиралась на домыслы или слухи: каждый вывод должен был подтверждаться вещественным следом на бумаге. В нижнем ящике стола в пункте `,
      ` лежали три штемпельных квитанции и полоска папиросной бумаги с подсчётом оттисков; сверка, выполненная ${p}, выявила два неучтённых пробных листа до `,
    ],
    beat2b: (q, _loc) => [
      `После переплётной ревизии ${q} проверила матрицу осведомлённости о пересмотренном графике частот. Лишь двое служащих в пункте `,
      ` располагали ключами от шифровального ящика, что неоспоримо указывало на внутреннее происхождение правки.`,
    ],
    beat3a: (p, loc, art) =>
      `За высокими окнами архива в пункте ${loc} на каменные карнизы опускались сумерки. ${p} уложил складную латунную лупу, две нетронутые палочки сургуча и документ (${art}) в клеёнчатый портфель, сверив каждую позицию по передаточной описи.`,
    beat3b: (p, q) => [
      `Перед уходом ${p} составил краткую контрольную записку прописными буквами машинописного рисунка и спрятал её за корешком расписания. Если ${q} успевала к узлу до рассвета, записка подтверждала фиксацию резервного передатчика на частоте `,
      ` при пороге затухания `,
      ` и обязательность двойной подписи на следующем рубеже.`,
    ],
    beat4a: (q) => [
      `При повторном просмотре переписки ${q} уловила тонкую привычку переписчика: всякий раз, когда груз пересекал альпийскую границу, он заменял римские цифры подчёркнутыми арабскими (`,
      `) и ставил пунктирную черту под таможенным штампом — точный поведенческий отпечаток, уже встреченный в портовом журнале Триеста.`,
    ],
    beat4b: (p, q) =>
      `«Обратите внимание на пробелы вокруг тире», — сказал ${p}, пододвигая лупу к ${q}. «В подлинных венских изданиях наборщик держит строгую отбивку, тогда как поддельные листы выдают себя неровными межсловными промежутками.»`,
    exp1: (p, loc, roman, s, idx, _art, _tr) => [
      `В ходе проверки ${roman}.${s + 1}.${idx + 1} ${p} выставил измерительный циркуль ровно на четырнадцать миллиметров и промерил береговые горизонтали из собрания в пункте ${loc}. Каждый третий штрих меридиана нёс тонкий заусенец двойного резца. Рядом с лупой лежал документ (`,
      `), на кромке которого сохранился слабый графитовый след. Сопоставление накладной на краску с таможенным реестром маршрута `,
      ` показало, что для тайного тиска на ручном цилиндровом станке оставалось не более девяноста минут.`,
    ],
    exp2: (q, s, _st) => [
      `${q} склонилась под зелёным абажуром, проверяя графу ${s + 2} станционного журнала. В отличие от грубых коммерческих оттисков, этот лист точно воспроизводил `,
      `старостильную антикву 11-го кегля`,
      `, зеркальные поля и тонкие линейки приливных примечаний. Однако опытный глаз словолитчика заметил лишние два градуса наклона курсивного амперсанда, что ${q} внесла под кодом `,
      ` в контрольную тетрадь.`,
    ],
    exp3: (p, loc) => [
      `За каменной аркой пункта ${loc} вечернее движение стихало до редкого трамвая и размеренных шагов ночного сторожа. В читальном зале действовало непреложное правило: никто не вправе опираться на сведения, не добытые документально на странице. Только третий экземпляр копирки позволил ${p} доказать, что стёртая запятая превратила `,
      ` в `,
      `, скрыв массу двух упакованных медных досок среди обычных городских альманахов.`,
    ],
    exp4: (q, loc) =>
      `На всём центральноевропейском коридоре зимняя непогода осложняла расписание, но не оправдывала ни одной ошибки в хронологической арифметике. Курьер, выезжавший из пункта ${loc} утренним скорым, неизменно сталкивался с паспортным контролем, сменой паровоза и сорокаминутной таможней. ${q} нанесла каждый отрезок на линованный лист, чтобы параллельные главы сходились с точностью до четверти часа.`,
    exp5: (p, folio) => [
      `На поле листа ${folio} ${p} обнаружил крошечный геометрический знак — восьмилучевую звезду компаса с чёрным ромбом в центре — оттиснутый индиговой краской за корешковой линейкой. Не считая клеймо случайной виньеткой, он измерил диаметр (`,
      `), отметил щербинку на северо-восточном луче и занёс находку в `,
      `Реестр сквозных предметов.`,
    ],
    exp6: (q, _st) => [
      `В двадцать минут каждого часа телетайп в нише оживал, выталкивая узкую полосу желтоватой бумаги в деревянный лоток. ${q} ровно оторвала ленту по латунной гребёнке и расшифровала пятизначные группы по разовой таблице станции `,
      `. Сообщение подтверждало, что конкурирующее ведомство очистило тайник шестью часами раньше ради подлинных промеров Триеста до закрытия зимнего графика конвоев.`,
    ],
  },
  plateCaptions: {
    'plate-01': { title: 'Иллюстрация I — Картографический архив на Рингштрассе, Вена', caption: 'Архивная фотография высокого разрешения: кедровые ящики для карт, латунные циркули и медная доска Адриатики 1938 года.' },
    'plate-02': { title: 'Иллюстрация II — Утренний туман у мола Аудаче, Триест', caption: 'Высококонтрастная чёрно-белая серебряная фотография портовых кнехтов Триеста и прибрежного парохода.' },
    'plate-03': { title: 'Иллюстрация III — Свинцовые матрицы Базельской словолитни', caption: 'Документальная макрофотография 4:3: наборные литеры, латунный микрометр и гравированная медная матрица.' },
    'plate-04': { title: 'Иллюстрация IV — Ночной экспресс Сен-Готард в альпийском тумане', caption: 'Вечерняя железнодорожная фотография под клёпаным металлическим дебаркадером для проверки теневых градаций.' },
    'plate-05': { title: 'Иллюстрация V — Коленкоровый том, латунная лупа и сургучная печать', caption: 'Квадратный архивный натюрморт 1:1: аспидный переплёт, складная лупа и карминовая печать компаса.' },
  },
});

// HEBREW (RTL non-joining script, optional niqqud, Latin-digit mixing)
const HEBREW_PACK = buildCompactPack({
  code: 'he',
  bcp47: 'he-IL',
  direction: 'rtl',
  title: 'פִּנְקַס הַמְּרִידִיאָן',
  subtitle: 'כרוניקה קרטוגרפית מתקופת המלחמה הקרה ומדד סְדָר רב-פורמטי',
  series: 'סדרת מונוגרפיות ארכיון נורת׳ברידג׳ · כרך I',
  imprint: 'הוצאת ארכיון נורת׳ברידג׳, ציריך ווינה',
  edition: 'מהדורת בדיקת עומס (RTF 1.9 / OOXML / ODF 1.3 / EPUB 3.0)',
  frontMatterLabel: 'מבוא',
  frontMatterTitle: 'תקציר עריכה וכרונולוגיה',
  frontMatterSubheading: 'תוכנית אימות עריכתית ורב-פורמטית',
  frontMatterIntro:
    'הוא כתב-יד ספרותי וטכני רחב-היקף לבחינת ממירי RTF, DOCX, ODT, HTML, Markdown, טקסט פשוט ו-EPUB 3.0 בכתב עברי מימין לשמאל, כולל שילוב ספרות לטיניות (1962, 48.20 kg), ניקוד חלקי, טבלאות מקוננות, רשימות ב-4 רמות והערות שוליים דו-כיווניות.',
  frontMatterRosterCaption: 'טבלה 0.1 — צוות השטח, סימנים מזהים ותחנות פתיחה',
  rosterHeaders: ['מבצע', 'תפקיד עריכתי', 'הרגל מזהה', 'תחנת מוצא'],
  chapterWord: 'פרק',
  appendixALabel: 'נספח א׳',
  appendixATitle: 'כרונולוגיה ראשית ומטריצת טבלאות מקוננות',
  appendixASubheading: 'א.1 מטריצת אימות למיזוג תאים וטבלאות מקוננות',
  appendixAIntro:
    'נספח זה מרכז מפתחות צופן, מעברי גבול מסילתיים וטבלאות משנה מקוננות לצורך אימות שמירת מיזוגי עמודות ושורות וכיוון קריאה מימין לשמאל בהמרה ל-EPUB.',
  appendixATableCaption: 'טבלה א.1 — מטריצת 12 התחנות לכרונולוגיה וצופן',
  appendixATableHeaders: ['תחנה', 'חותמת זמן (CET)', 'מסמך עיקרי וטבלת משנה', 'סכום ביקורת'],
  appendixBLabel: 'נספח ב׳',
  appendixBTitle: 'טיפוגרפיה דו-כיוונית, יוניקוד ותאימות פורמטים',
  appendixBSubheading: 'ב.1 ספסל ניסוי לעיצוב מקוון ושילוב עברית–ספרות',
  figurePrefix: 'איור',
  tablePrefix: 'טבלה',
  footnotesHeading: 'הערות שוליים לפרק',
  contentsHeading: 'תוכן עניינים',
  reportClassEven: 'טלפרינטר ארכיוני · מוגבל',
  reportClassOdd: 'יירוט שליח · מאומת',
  reportLabels: { from: 'מאת: ', to: 'אל: ', subj: 'נושא: ', body: 'תוכן: ', redaction: 'השחרה: ' },
  reportBodyTemplate: (t) =>
    `מעבר אושר (${t}). שלוש הדפסות נחושת הושוו לגיליון ההגהה המקורי. נמצאו שתי סטיות בעמודת העומק IV. יש לשמור את המעטפה החתומה עד לאימות הסופי.`,
  reportRedactionText: '[שם הקוד של השליח הוסר לפי נוהל 7B]',
  letterSalutation: (n) => `${n} היקרה,`,
  letterPara1Parts: [
    'אני כותב אלייך בכתב יד לפני ששליח הלילה סוגר את תיק הבד, שכן תחנת הטלגרף המקומית שומרת עותק פחם מכל מברק מעל 40 מילים. בדיקת ',
    ' אישרה את חששנו: גורם בעל גישה ללוחות המקוריים שינה את קנה-המידה של המרידיאן לפני כריכת המהדורה החופית.',
  ],
  letterPara2Parts: [
    'שמרי את מפתח הפליז השני תפור בבטנת המעיל ואל תסמכי על לוח זמנים המשמיט את עצירת המכס בגבול. אפגוש אותך בתחנה הבאה הרשומה ב-',
    ' מיד לאחר אימות גיליון ההגהה האחרון.',
  ],
  letterSignoff: 'במשנה זהירות,',
  listTitlePrefix: 'מדרג אימות מבצעי',
  listLabels: {
    audit: 'ביקורת ארכיון ראשונית',
    auditRest: (a) => `בדוק את שלמות ${a} באור צדדי אלכסוני.`,
    paper: 'בדיקת נייר וסימן מים',
    paperRest: 'אמת נייר כותנה במשקל 115 g/m² עם מרווח קווי שרשרת של 26.5 מ״מ.',
    micro: 'בדיקה מיקרו-טיפוגרפית',
    microRest: 'בדוק ניקוד (מְרִידִיאָן), שילוב מספרים לטיניים ויישור שוליים מימין לשמאל.',
    leaf: 'רמה 4 — בדיקת קצה',
    leafRest: 'תעד סטיות ברמת ±0.05 נקודה ופסול עותקים מצולמים.',
    cross: 'רמה 4 — הצלבה כפולה',
    crossRest: 'בדוק התאמת עמודים נגדיים ומיקום מספרי עמוד בשוליים החיצוניים.',
    chrono: 'אימות עוגן כרונולוגי',
    chronoRest: (t) => `השווה את מסלול המעבר (${t}) מול לוח השעון האחיד.`,
    custody: 'פרוטוקול העברת משמורת',
    custodyRest: (l) => `רשום כינויים פעילים, מצב פיזי ומשקל החבילה לפני יציאה מ-${l}.`,
    dual: 'חתימה כפולה קבועה',
    dualRest: (p, q) => `${p} ו-${q} חותמים על שני העותקים בדיו ארכיונית עמידה.`,
  },
  tableLabels: {
    caption: (n, l, s) => `טבלה ${n}.1 — אימות כרונולוגיה, מעבר וכיוונים ב-${l} (${s})`,
    headers: ['קוד', 'אירוע ומיקום', 'ממצא וטבלת משנה', 'זמן / סטייה'],
    nestedCaption: 'טבלת משנה: סטיית אזימוט',
    nestedHeaders: ['ציר', 'סטייה (שניות קשת)'],
    primary: 'בדיקה ראשונית — ',
    examined: (a) => `נבדק המסמך ${a} ואומת חותם העד.`,
    witness: 'עד משני — ',
    confirmedPrefix: 'אומתו ',
    chainLines: 'מרווחי קווי השרשרת (26.5 מ״מ)',
    confirmedSuffix: ' וצפיפות הדיו מול גיליון המיצקה IV.',
    merged: 'סיכום מסדרון מאוחד: ',
    onClock: 'לפי השעון',
  },
  quoteText:
    '״בבית דפוס מנוהל היטב דבר אינו נעלם לחלוטין. גם לאחר שהאותיות מותכות מחדש, עקבותיהן נותרים בפנקס צריכת הדיו ובמשקל גיליונות הכותנה הלחים.״',
  quoteAttrPrefix: '— הערת שוליים של ד״ר תומאס ברק, גיליון מלאי',
  footnoteLabels: {
    anchor: (r, d, l, t) => `עוגן כרונולוגי פרק ${r}: ${d} · ${l}. מעבר מאומת: ${t}.`,
    ref: (s, b) => `הפניה ארכיונית (${s}/${String(b + 1).padStart(2, '0')}): הוצלבה מול השעון האחיד בטווח ±2 דקות.`,
    typo: 'הערה טיפוגרפית: גוף 11pt, ריווח שורות 1.42× וזרימת טקסט RTL עם ספרות לטיניות.',
    custody: (a) => `שרשרת משמורת: ${a} — שמור ללא שינוי מאז המסירה הקודמת.`,
    carto: 'דיוק קרטוגרפי: שארית טריאנגולציה σ = 0.018″ בשלוש נקודות ייחוס (ראה נספח א׳).',
    teletype: (s) => `מקור טלפרינטר (${s}): סרט בודו 5-ערוצי בגופן ברוחב קבוע.`,
    table: (n) => `הערת טבלה ${n}.1: הערת שוליים בתא ממוזג לבדיקת המרה ל-EPUB.`,
    list: 'הערת תבליטים: ארבעה סמלי יוניקוד מובחנים (◆, ◇, ❧, ▸) ב-4 רמות.',
    scene: (s, sc, f) => `אימות עריכתי (${s} · סצנה ${sc}): מאומת מול גיליון ${f}.`,
    appA: 'הערת נספח א׳ בתוך טבלה מקוננת: בדוק קישור חזור דו-כיווני בקורא ה-EPUB.',
  },
  sceneSubheadings: [
    'מקור ארכיוני ובדיקת נייר פורנזית',
    'לוח זמני רכבות והצלבת גבולות',
    'ביקורת הדפסות מבית יציקת האותיות',
    'תדרי צופן וממסרי טלגרף',
    'העברת משמורת ותצפית מסדרון',
    'הערות שוליים ורצף סימנים מזהים',
    'השוואת גיליונות הגהה בבית הדפוס',
    'מכתב לילה ויומן תחנה',
    'טריאנגולציה קרטוגרפית של אזימוטים',
    'בדיקת תפירה וסימני מים',
    'פער משקל בדואר הדיפלומטי',
    'ספירת מלאי סופית לפני יציאה',
  ],
  chapters: [
    { title: 'מלאי לוחות הנחושת ברינגשטראסה', dateline: 'יום ד׳, 14 בנובמבר 1962 · 07:15 CET', location: 'וינה, רובע 1', artifact: 'לוח נחושת חרוט משנת 1938 של צפון הים האדריאטי', transitDetail: 'רכבת מהירה 412 מתחנת הדרום ב-11:05 (4 שעות ו-35 דקות לגראץ)', leadIn: 'עוד לפני שהחשמלית', openingRest: 'הראשונה חצתה את הפסים הקפואים לאורך הרינגשטראסה, פתח הנריק לינדהולם את ארון הארז ובדק כי חותם הפליז של מגירה 14 הוסט ברבע מילימטר.' },
    { title: 'תעודות המשלוח בתחנת גראץ', dateline: 'יום ד׳, 14 בנובמבר 1962 · 15:40 CET', location: 'גראץ, מחסן עמק מור', artifact: 'תעודת משלוח חתומה בשעווה עם שני משקלים סותרים', transitDetail: 'רכבת משא לילית 88 דרך מעבר שפילפלד (עצירת מכס 52 דקות)', leadIn: 'גשם ניתך על גג', openingRest: 'הברזל של רציף 2 בזמן שהמפקח אמיל ורגה הניח את עותק הפחם לצד הקליבר והצביע בשקט על עמודת הקילוגרמים המתוקנת.' },
    { title: 'מדידות עומק ליד מולו אודאצ׳ה', dateline: 'יום ה׳, 15 בנובמבר 1962 · 06:15 CET', location: 'טריאסטה, הנמל החופשי', artifact: 'אלמנך גאות חלול בכריכת בד אפורה', transitDetail: 'אוניית החוף סן מרקו ברציף 4 בשעה 06:00; מכס 25 דקות', leadIn: 'ערפל מלוח התגנב', openingRest: 'בין עמודי הקשירה של מולו אודאצ׳ה בזמן שמרתה קובאץ׳ ספרה 4 צפירות ארוכות מאישור המכס שהתעכב ב-18 דקות בדיוק.' },
    { title: 'ההדפסה המצולמת בוונציה', dateline: 'יום ה׳, 15 בנובמבר 1962 · 19:30 CET', location: 'ונציה, כריכיית דורסודורו', artifact: 'הדפס ברומיד שנגזר ב-3 נקודות צר מדי', transitDetail: 'רכבת ישירה רפידו 19 מטריאסטה לסנטה לוצ׳יה (שעתיים ו-8 דקות)', leadIn: 'תחת מנורת הבטיחות', openingRest: 'הענברית בדורסודורו היטה ד״ר תומאס ברק את שני הגיליונות בזווית 15 מעלות עד שקווי השרשרת חשפו איזה דף צולם.' },
    { title: 'רכבת השינה במנהרת גוטהרד', dateline: 'יום ו׳, 16 בנובמבר 1962 · 02:10 CET', location: 'מסדרון הרכבת קיאסו–איירולו', artifact: 'קבלת קרון מסעדה מנוקבת ב-4 ספרות אזוריות', transitDetail: 'רכבת הלילה גוטהרד (מילאנו–ציריך), חציית מנהרה 14 דקות', leadIn: 'בעצירת המכס השווייצרי', openingRest: 'בקיאסו שמר הנריק לינדהולם את כף ידו השמאלית שטוחה על אבזם הפליז — הסימן השקט שבאמצעותו ידעו עמיתיו שהוא סופר צעדים במסדרון.' },
    { title: 'פנקס הכספות בבאנהופשטראסה', dateline: 'יום ו׳, 16 בנובמבר 1962 · 09:05 CET', location: 'ציריך, אגף כספות 3', artifact: 'יומן כפול-מפתח לאוקטובר–נובמבר 1962', transitDetail: 'הגעה לציריך ב-08:20 CET; הליכה 18 דקות', leadIn: 'באגף הכספות השלישי', openingRest: 'נידף ריח של שבבי ארז ושמן מינרלי כשנאדין אורל פתחה את דף 94 והצביעה על חתימה שנרשמה 36 שעות לפני הגעת בעליה.' },
    { title: 'תדרי הטלגרף מעל ברן', dateline: 'שבת, 17 בנובמבר 1962 · 14:20 CET', location: 'ברן, מרכזת הטלגרף הפדרלית', artifact: 'סרט בודו 5-ערוצי מודבק במסגרת 118', transitDetail: 'רכבת מהירה ציריך–ברן (שעה ו-28 דקות); חשמלית 9', leadIn: 'בתוך התא האקוסטי', openingRest: 'של המרכזת העבירה מרתה קובאץ׳ את סרט הנייר דרך הקורא הידני וסימנה את השנייה שבה ירד התדר ב-6 קילוסייקל.' },
    { title: 'סגסוגת האותיות במיצקת באזל', dateline: 'יום א׳, 18 בנובמבר 1962 · 10:45 CET', location: 'באזל, רובע הדפוס קליינבאזל', artifact: 'גיליון הגהה מאותיות גרמון 11pt מעורבות', transitDetail: 'רכבת SBB ברן–באזל (שעה ו-12 דקות); מעבורת הריין 6 דקות', leadIn: 'מטילי עופרת ואנטימון', openingRest: 'התקררו על שולחן היציקה כשד״ר תומאס ברק בחן בזכוכית מגדלת אות נטויה שנוצקה בלייפציג ולא בבאזל.' },
    { title: 'השק הדיפלומטי בז׳נבה', dateline: 'יום ב׳, 19 בנובמבר 1962 · 08:30 CET', location: 'ז׳נבה, רציף מון בלאן', artifact: 'שק דואר בד שחותם העופרת שלו נושא סימן מיצקה הפוך', transitDetail: 'רכבת ישירה באזל–ז׳נבה דרך ביל (שעתיים ו-54 דקות)', leadIn: 'ערפל עלה מאגם', openingRest: 'ז׳נבה בפסים איטיים בעת שנאדין אורל השוותה את חותם העופרת של השק מווינה לדוגמת החותם הרשומה במשרד.' },
    { title: 'עיקולי האלפים מעל אינסברוק', dateline: 'יום ב׳, 19 בנובמבר 1962 · 21:15 CET', location: 'אינסברוק, כביש מעבר ברנר', artifact: 'מפת תבליט מרופדת פשתן מסומנת בגובה 1,400 מטר', transitDetail: 'אקספרס ארלברג ציריך–אינסברוק (3 שעות ו-55 דקות)', leadIn: 'שלג נערם על מבודדי', openingRest: 'הטלפון במעבר ברנר כשהנריק לינדהולם בדק את מד המרחק וחישב כי רכב הדואר מבולצנו לא יכול להגיע לפני 22:00.' },
    { title: 'ביקורת רציף הנהר בפראג', dateline: 'יום ג׳, 20 בנובמבר 1962 · 13:50 CET', location: 'פראג, שלוחת ארכיון ולטאבה', artifact: 'העמודה השלישית החסרה מפנקס הטריאנגולציה של הדנובה', transitDetail: 'רכבת זלצבורג–לינץ–בודיוביצה (6 שעות ו-40 דקות)', leadIn: 'דוברות דחפו גושי', openingRest: 'קרח אפורים תחת גשרי הולטאבה כשמרתה קובאץ׳ הניחה את נייר השרטוט מעל ספר השיטפונות ושלוש נקודות ייחוס הסתדרו בקו אחד.' },
    { title: 'האימות האחרון בגבול ברלין', dateline: 'יום ד׳, 21 בנובמבר 1962 · 22:50 CET', location: 'ברלין, מעבר צ׳ארלי', artifact: 'הכרך הראשי המאגד לוח נחושת, הגהה ויומן צופן', transitDetail: 'דואר לילה פראג–דרזדן–ברלין (7 שעות ו-15 דקות)', leadIn: 'מנורות הקשת ציירו', openingRest: 'קווים גיאומטריים חדים על אבני הרחוב הרטובות כשהנריק לינדהולם סגר את הפנקס הכרוך בבד, משוכנע שכל נתון יושב על שעון אחד רציף.' },
  ],
  proseTemplates: {
    beat1a: (p, q, loc, _tr, art) => [
      `${p} פרש את דף השרטוט על שולחן האלון ב-${loc} וייצב את פינותיו בארבע משקולות פליז. כל סימון בעיפרון בשוליים התאים להגעה מתועדת במסגרת `,
      ` מבלי להשאיר שעה לא מוסברת בין תחנות הגבול.`,
      ` ממול השוותה ${q} את קנה-המידה של המרידיאן מול ${art}, והוכיחה כי הסטה של 4 שניות קשת מסיטה את קו העגינה ביותר מ-90 מטר.`,
    ],
    beat1b: (p, q, _st) => [
      `${q} הקישה בשקט בסרגל העצם על מספר העמוד: ״יריב המחליף מפה שלמה מעורר חשד מיידי; חכם ממנו משמר את הטיפוגרפיה ומזייף עמודת עומק אחת.״ ${p} רשם את הפער תחת הקוד `,
      ` ומחק את ההשערה הקודמת בדבר `,
      `רעש מסדרון בלתי מאומת`,
      ` תוך אישור הקריאה הברומטרית מתחנה `,
    ],
    beat2a: (p, _loc) => [
      `הרישום בפנקס לא נשען על שמועות אלא על עקבות פיזיים מתועדים. במגירה התחתונה של משרד `,
      ` נמצאו 3 קבלות חתומות וגיליון ספירת הרצות שחשפו בפני ${p} שתי הגהות בלתי רשומות לפני השעה `,
    ],
    beat2b: (q, _loc) => [
      `לאחר בדיקת הכריכה סקרה ${q} את טבלת התפוצה של לוח התדרים המתוקן. רק שני פקידים ב-`,
      ` החזיקו במפתח מגירת הצפנים, מה שהוכיח שהשינוי בוצע מתוך הלשכה האזורית.`,
    ],
    beat3a: (p, loc, art) =>
      `מעבר לחלונות הארכיון ב-${loc} ירדה הדמדומים על הכרכובים. ${p} ארז את זכוכית המגדלת המתקפלת, שני מקלות שעווה ואת ${art} בתיק האטום לאחר בדיקת הרשימה.`,
    beat3b: (p, q) => [
      `לפני צאתו כתב ${p} כרטיס אישור קצר והחליק אותו מאחורי כריכת לוח הרכבות, כדי ש-${q} תוודא עם שחר שמשדר הגיבוי מכויל לתדר `,
      ` עם תקרת הנחתה של `,
      ` וחובת חתימה כפולה בכל מעבר גבול.`,
    ],
    beat4a: (q) => [
      `בקריאה השנייה של תיק המכתבים זיהתה ${q} הרגל עקבי של המעתיק: בכל חציית גבול אלפיני הוא החליף ספרות רומיות בספרות מודגשות בקו (`,
      `) ומתח קו מנוקד מתחת לחותם המכס — אותה טביעת התנהגות שנראתה בנמל טריאסטה.`,
    ],
    beat4b: (p, q) =>
      `${p} החליק את זכוכית המגדלת אל ${q}: ״שימי לב לרווח סביב המקף; בהדפסות המקור מווינה הריווח אחיד, ואילו בזיוף נוצרים פערים לא סימטריים.״`,
    exp1: (p, loc, roman, s, idx, _art, _tr) => [
      `בסבב ביקורת ${roman}.${s + 1}.${idx + 1} כייל ${p} את הקליבר ל-14 מ״מ בדיוק ובחן את קווי החוף השמורים ב-${loc}. בכל מרידיאן שלישי הופיע גרד כפול שהעיד על חריטה מזורזת. לצד העדשה הונח `,
      ` ועל שוליו נותרו סימני גרפיט. הצלבת רישום הדיו עם יומן המכס של `,
      ` הותירה חלון זמן של 90 דקות בלבד להדפסת הזיוף ולייבושו לפני הביקורת.`,
    ],
    exp2: (q, s, _st) => [
      `${q} רכנה תחת המנורה הירוקה כדי לבחון את עמודה ${s + 2} ביומן התחנה. בניגוד לדפוס מסחרי זול, הגיליון שמר על פרופורציות `,
      `אותיות 11pt קלאסיות`,
      ` ואיזון שוליים. אף על פי כן זוהתה נטייה חריגה של 2 מעלות באות נטויה אחת, ו-${q} תיעדה את קוד האימות `,
      ` בפנקס המיצקה.`,
    ],
    exp3: (p, loc) => [
      `מחוץ לארקדות האבן של ${loc} שככה התנועה פרט לחשמלית לילית וצעדי השומר. באולם הקריאה נשמר כלל ברזל: אין מסקנה ללא מסמך. רק עם הגעת עותק הפחם השלישי הוכיח ${p} כי נקודה עשרונית שנמחקה הפכה `,
      ` ל-`,
      ` כדי להסוות שני לוחות נחושת בתוך משלוח רגיל של אלמנכים.`,
    ],
    exp4: (q, loc) =>
      `מזג האוויר החורפי במרכז אירופה סיבך את לוחות הזמנים אך לא התיר חריגה מהשעון האחיד. כל שליח היוצא מ-${loc} ברכבת הבוקר נדרש לביקורת דרכונים, החלפת קטר ו-40 דקות מכס. ${q} שרטטה כל מקטע על נייר מילימטרי בדיוק של רבע שעה.`,
    exp5: (p, folio) => [
      `בשולי גיליון ${folio} מצא ${p} סמל גיאומטרי זעיר — שושנת רוחות מתומנת בדיו אינדיגו. במקום להתעלם ממנו מדד את קוטרו (`,
      `) ותיעד את הפגם בקרן הצפון-מזרחית בתוך `,
      `רשימת החפצים העוקבים.`,
    ],
    exp6: (q, _st) => [
      `בדקה ה-20 לכל שעה טרטר הטלפרינטר בגומחה ופלט סרט נייר צר. ${q} תלשה את הסרט ופיענחה את קבוצות 5 הספרות בעזרת מפתח תחנה `,
      `. ההודעה אישרה כי הלשכה היריבה רוקנה את תיבת המסירה 6 שעות קודם לכן כדי להשיג את מדידות טריאסטה לפני סגירת לוח השיירות.`,
    ],
  },
  plateCaptions: {
    'plate-01': { title: 'איור I — ארכיון המפות ברינגשטראסה, וינה', caption: 'צילום ארכיון ברזולוציה גבוהה של מגירות ארז, מחוגת פליז ולוח הנחושת האדריאטי משנת 1938.' },
    'plate-02': { title: 'איור II — ערפל בוקר במולו אודאצ׳ה, טריאסטה', caption: 'צילום מונוכרום בעל ניגודיות גבוהה של עמודי הקשירה ואוניית החוף בערפל.' },
    'plate-03': { title: 'איור III — אותיות עופרת במיצקת באזל', caption: 'תצלום תקריב דוקומנטרי ביחס 4:3 של אותיות דפוס, מיקרומטר פליז ומטריצת נחושת.' },
    'plate-04': { title: 'איור IV — רכבת הלילה גוטהרד בערפל האלפיני', caption: 'צילום לילה תחת גג התחנה המסומר לבחינת פירוט גווני צל כהים.' },
    'plate-05': { title: 'איור V — פנקס כרוך, זכוכית מגדלת וחותם שעווה', caption: 'תצלום ארכיון מרובע 1:1 של הכריכה האפורה, העדשה המתקפלת וחותם שושנת הרוחות.' },
  },
});

// PERSIAN (RTL Arabic-script variant with Persian digits ۰-۹)
// NOTE FOR NATIVE-SPEAKER REVIEW: Concise archival Persian sentences authored for RTL + Persian-digit converter stress testing.
const PERSIAN_PACK = buildCompactPack({
  code: 'fa',
  bcp47: 'fa-IR',
  direction: 'rtl',
  title: 'دفتر نصف‌النهار',
  subtitle: 'وقایع‌نگاری نقشه‌برداری و آزمون حروف‌چینی چندقالب',
  series: 'مجموعه اسناد بایگانی نورث‌بریج · جلد ۱',
  imprint: 'انتشارات بایگانی نورث‌بریج، زوریخ و وین',
  edition: 'نسخه آزمون فشار (RTF 1.9 / OOXML / ODF 1.3 / EPUB 3.0)',
  frontMatterLabel: 'پیشگفتار',
  frontMatterTitle: 'خلاصه ویرایشی و گاه‌شمار',
  frontMatterSubheading: 'برنامه بررسی چندقالب و حروف‌چینی راست‌به‌چپ',
  frontMatterIntro:
    'یک متن آزمایشی بلند به زبان فارسی برای سنجش تبدیل‌کننده‌های RTF، DOCX، ODT، HTML، Markdown، متن ساده و EPUB 3.0 با جهت راست‌به‌چپ، ارقام فارسی (۰ تا ۹)، جدول‌های تودرتو، فهرست‌های چهارسطحی و پاورقی‌های دوطرفه است.',
  frontMatterRosterCaption: 'جدول ۰.۱ — افراد اصلی، نشانه‌های رفتاری و ایستگاه آغازین',
  rosterHeaders: ['مأمور', 'نقش ویرایشی', 'نشانه ثابت', 'ایستگاه آغازین'],
  chapterWord: 'فصل',
  appendixALabel: 'پیوست الف',
  appendixATitle: 'گاه‌شمار کل و ماتریس جدول‌های تودرتو',
  appendixASubheading: 'الف.۱ آزمون ادغام ستون و ردیف در جدول‌ها',
  appendixAIntro:
    'این پیوست کلیدهای رمز، گذرگاه‌های مرزی و جدول‌های فرعی را برای بررسی حفظ ادغام خانه‌ها و جهت راست‌به‌چپ در تبدیل به EPUB گردآوری می‌کند.',
  appendixATableCaption: 'جدول الف.۱ — ماتریس دوازده ایستگاه بایگانی',
  appendixATableHeaders: ['ایستگاه', 'زمان (CET)', 'سند اصلی و جدول فرعی', 'جمع کنترلی'],
  appendixBLabel: 'پیوست ب',
  appendixBTitle: 'آزمون حروف‌چینی فارسی، ارقام و یونیکد',
  appendixBSubheading: 'ب.۱ بررسی سبک‌های درون‌خطی و جهت متن',
  figurePrefix: 'شکل',
  tablePrefix: 'جدول',
  footnotesHeading: 'پاورقی‌های فصل',
  contentsHeading: 'فهرست مطالب',
  reportClassEven: 'تلگراف بایگانی · محرمانه',
  reportClassOdd: 'گزارش پیک · تأیید شده',
  reportLabels: { from: 'از: ', to: 'به: ', subj: 'موضوع: ', body: 'متن: ', redaction: 'حذف: ' },
  reportBodyTemplate: (t) =>
    `عبور تأیید شد (${t}). سه نسخه چاپی با نمونه اصلی ریخته‌گری تطبیق داده شد. دو خطا در ستون عمق ثبت گردید. پاکت مهرشده تا بررسی نهایی حفظ شود.`,
  reportRedactionText: '[نام مستعار پیک طبق دستورالعمل ۷ب حذف شد]',
  letterSalutation: (n) => `${n} گرامی،`,
  letterPara1Parts: [
    'این نامه را با دست می‌نویسم پیش از آنکه پیک شبانه کیف برزنتی را ببندد. بررسی دقیق ',
    ' نگرانی ما را تأیید کرد: فردی با دسترسی به لوح اصلی، عدد نصف‌النهار را پیش از صحافی تغییر داده است.',
  ],
  letterPara2Parts: [
    'کلید برنجی دوم را در آستر کت نگه دار و به زمان‌بندی بدون توقف گمرک اعتماد نکن. پس از بررسی آخرین صفحه چاپی، تو را در ایستگاه بعدی فهرست ',
    ' خواهم دید.',
  ],
  letterSignoff: 'با احتیاط کامل،',
  listTitlePrefix: 'سلسله‌مراتب بررسی عملیاتی',
  listLabels: {
    audit: 'بازرسی اولیه بایگانی',
    auditRest: (a) => `سلامت فیزیکی ${a} را زیر نور مایل بررسی کنید.`,
    paper: 'آزمایش کاغذ و ته‌نقش',
    paperRest: 'کاغذ کتان ۱۱۵ گرم و فاصله خط زنجیره‌ای ۲۶.۵ میلی‌متر را تأیید کنید.',
    micro: 'بررسی ریزحروف‌چینی',
    microRest: 'اتصال حروف فارسی (گ، چ، پ، ژ) و نمایش ارقام فارسی ۰ تا ۹ را کنترل کنید.',
    leaf: 'سطح چهارم — بررسی نهایی',
    leafRest: 'اختلاف‌ها را با دقت ۰.۰۵ نقطه ثبت کرده و نسخه‌های عکاسی را کنار بگذارید.',
    cross: 'سطح چهارم — تطبیق دوطرفه',
    crossRest: 'تراز صفحات روبه‌رو و جایگاه شماره‌صفحه در حاشیه بیرونی را بسنجید.',
    chrono: 'تطبیق گاه‌شمار',
    chronoRest: (t) => `مسیر عبور (${t}) را با تقویم یکپارچه مقایسه کنید.`,
    custody: 'پروتکل تحویل امانت',
    custodyRest: (l) => `پیش از خروج از ${l}، وزن بسته مهرشده و وضعیت سند را ثبت کنید.`,
    dual: 'امضای دوگانه ثابت',
    dualRest: (p, q) => `${p} و ${q} هر دو رسیدها را با جوهر ماندگار امضا می‌کنند.`,
  },
  tableLabels: {
    caption: (n, l, s) => `جدول ${n}.۱ — تطبیق زمان و مسیر در ${l} (${s})`,
    headers: ['کد', 'رویداد و مکان', 'شاهد و جدول فرعی', 'زمان / انحراف'],
    nestedCaption: 'جدول فرعی: انحراف زاویه',
    nestedHeaders: ['محور', 'انحراف (ثانیه قوسی)'],
    primary: 'بررسی نخست — ',
    examined: (a) => `سند ${a} بررسی و مهر شاهد تأیید شد.`,
    witness: 'شاهد دوم — ',
    confirmedPrefix: 'تأیید شد: ',
    chainLines: 'فاصله خطوط زنجیره‌ای ۲۶.۵ میلی‌متر',
    confirmedSuffix: ' و غلظت جوهر مطابق با نمونه چهارم.',
    merged: 'خلاصه مسیر ادغام‌شده: ',
    onClock: 'مطابق ساعت',
  },
  quoteText:
    '«در یک چاپخانه منظم هیچ چیز به‌طور کامل ناپدید نمی‌شود؛ حتی پس از ذوب شدن حروف سربی، رد آن در دفتر مصرف جوهر و وزن کاغذ باقی می‌ماند.»',
  quoteAttrPrefix: '— یادداشت حاشیه دکتر توماس برک، برگه فهرست',
  footnoteLabels: {
    anchor: (r, d, l, t) => `لنگر زمانی فصل ${r}: ${d} · ${l}. عبور ثبت‌شده: ${t}.`,
    ref: (s, b) => `ارجاع بایگانی (${s}/${b + 1}): تطبیق با گاه‌شمار یکپارچه با دقت ۲ دقیقه.`,
    typo: 'نکته حروف‌چینی: متن ۱۱ نقطه، فاصله خط ۱.۴۲ و چیدمان راست‌به‌چپ با ارقام فارسی.',
    custody: (a) => `زنجیره نگهداری: ${a} — بدون تغییر از تحویل پیشین.`,
    carto: 'دقت نقشه‌برداری: خطای مثلث‌بندی σ = ۰.۰۱۸″ در سه نقطه مرجع (پیوست الف).',
    teletype: (s) => `منبع تلگراف (${s}): نوار پنج‌کاناله با قلم هم‌عرض.`,
    table: (n) => `پاورقی جدول ${n}.۱: آزمون لینک پاورقی درون خانه ادغام‌شده در EPUB.`,
    list: 'نکته فهرست: حفظ چهار نشانه یونیکد متمایز (◆، ◇، ❧، ▸) در چهار سطح.',
    scene: (s, sc, f) => `بررسی ویرایشی (${s} · صحنه ${sc}): تطبیق با برگ ${f}.`,
    appA: 'پاورقی پیوست الف در جدول تودرتو: بازگشت دوطرفه لینک را در کتاب‌خوان بررسی کنید.',
  },
  sceneSubheadings: [
    'پیشینه بایگانی و بررسی کاغذ',
    'جدول قطارها و تطبیق مرزی',
    'بازرسی چاپ ریخته‌گری حروف',
    'بسامدهای رمز و مخابره تلگراف',
    'تحویل امانت و پایش مسیر',
    'یادداشت‌های حاشیه و پیوستگی',
    'مقایسه برگه‌های نمونه‌خوانی',
    'نامه شبانه و دفتر ایستگاه',
    'مثلث‌بندی زاویه‌های نقشه',
    'بررسی دوخت و ته‌نقش کاغذ',
    'اختلاف وزن کیف دیپلماتیک',
    'شمارش پایانی پیش از حرکت',
  ],
  chapters: [
    { title: 'فهرست لوح‌های مسی در وین', dateline: 'چهارشنبه، ۲۳ آبان ۱۳۴۱ (۱۴ نوامبر ۱۹۶۲) · ۰۷:۱۵ CET', location: 'وین، منطقه ۱', artifact: 'لوح مسی حکاکی‌شده سال ۱۹۳۸ دریای آدریاتیک', transitDetail: 'قطار سریع ۴۱۲ ساعت ۱۱:۰۵ (۴ ساعت و ۳۵ دقیقه تا گراتس)', leadIn: 'پیش از عبور نخستین', openingRest: 'تراموای صبحگاهی در رینگ‌اشتراسه، هنریک لیندهولم کشوی چهاردهم بایگانی را گشود و دید مهر برنجی یک‌چهارم میلی‌متر چرخیده است.' },
    { title: 'بارنامه‌های انبار گراتس', dateline: 'چهارشنبه، ۱۴ نوامبر ۱۹۶۲ · ۱۵:۴۰ CET', location: 'گراتس، انبار دره مور', artifact: 'بارنامه مهرشده با دو وزن متفاوت', transitDetail: 'قطار باری شبانه ۸۸ از مرز اشپیل‌فلد (توقف ۵۲ دقیقه)', leadIn: 'باران بر سقف آهنی', openingRest: 'سکوی دوم می‌بارید و بازرس امیل وارگا نسخه کاربنی را کنار کولیس برنجی گذاشت و به ستون کیلوگرم دست‌کاری‌شده اشاره کرد.' },
    { title: 'عمق‌سنجی اسکله تریسته', dateline: 'پنج‌شنبه، ۱۵ نوامبر ۱۹۶۲ · ۰۶:۱۵ CET', location: 'تریسته، بندر آزاد', artifact: 'دفترچه جزرومد توخالی با جلد پارچه‌ای', transitDetail: 'کشتی ساحلی سن مارکو ساعت ۰۶:۰۰؛ گمرک ۲۵ دقیقه', leadIn: 'مه نمکی میان ستون‌های', openingRest: 'سنگی اسکله پخش شد و مارتا کواچ چهار سوت قایق گمرک را شمرد که تأخیر ۱۸ دقیقه‌ای را تأیید می‌کرد.' },
    { title: 'نسخه عکاسی جایگزین در ونیز', dateline: 'پنج‌شنبه، ۱۵ نوامبر ۱۹۶۲ · ۱۹:۳۰ CET', location: 'ونیز، کارگاه صحافی دورسودورو', artifact: 'چاپ عکاسی که ۳ نقطه باریک‌تر بریده شده بود', transitDetail: 'قطار مستقیم راپیدو ۱۹ از تریسته به ونیز (۲ ساعت و ۸ دقیقه)', leadIn: 'زیر چراغ کهربایی کارگاه', openingRest: 'دکتر توماس برک دو برگ را با زاویه ۱۵ درجه کج کرد تا خطوط کاغذ کتان نسخه چاپی را از نسخه عکاسی جدا کند.' },
    { title: 'قطار شبانه گذرگاه گوتهارد', dateline: 'جمعه، ۱۶ نوامبر ۱۹۶۲ · ۰۲:۱۰ CET', location: 'مسیر ریلی کیاسو–آیرولو', artifact: 'رسید واگن رستوران با کد چهاررقمی ریلی', transitDetail: 'قطار شبانه گوتهارد (میلان–زوریخ)، عبور از تونل ۱۴ دقیقه', leadIn: 'در توقف گمرک سوئیس', openingRest: 'در کیاسو، هنریک لیندهولم کف دست چپ خود را روی قفل برنجی کیف نگه داشت تا قدم‌های راهرو را بشمارد.' },
    { title: 'دفتر خزانه در زوریخ', dateline: 'جمعه، ۱۶ نوامبر ۱۹۶۲ · ۰۹:۰۵ CET', location: 'زوریخ، بخش سوم خزانه', artifact: 'دفتر کلید دوگانه مهر و آبان ۱۹۶۲', transitDetail: 'ورود به زوریخ ساعت ۰۸:۲۰؛ پیاده‌روی ۱۸ دقیقه', leadIn: 'در تالار سوم خزانه', openingRest: 'بوی چوب سدر و روغن می‌آمد که نادین اورل صفحه ۹۴ را باز کرد و امضایی را یافت که ۳۶ ساعت پیش از ورود صاحبش ثبت شده بود.' },
    { title: 'بسامدهای تلگراف در برن', dateline: 'شنبه، ۱۷ نوامبر ۱۹۶۲ · ۱۴:۲۰ CET', location: 'برن، مرکز تلگراف فدرال', artifact: 'نوار پانچ پنج‌کاناله متصل‌شده در قاب ۱۱۸', transitDetail: 'قطار زوریخ–برن (۱ ساعت و ۲۸ دقیقه)؛ تراموای ۹', leadIn: 'در اتاقک عایق صدای', openingRest: 'مرکز مخابرات، مارتا کواچ نوار کاغذی را از دستگاه عبور داد و ثانیه افت ۶ کیلوسیکل را علامت زد.' },
    { title: 'آلیاژ حروف در ریخته‌گری بازل', dateline: 'یکشنبه، ۱۸ نوامبر ۱۹۶۲ · ۱۰:۴۵ CET', location: 'بازل، محله چاپخانه‌ها', artifact: 'برگه نمونه‌خوانی با حروف گاراموند ۱۱ نقطه ناهمسان', transitDetail: 'قطار برن–بازل (۱ ساعت و ۱۲ دقیقه)؛ قایق راین ۶ دقیقه', leadIn: 'شمش‌های سرب و آنتیموان', openingRest: 'روی میز ریخته‌گری سرد می‌شدند و دکتر توماس برک با ذره‌بین ثابت کرد حرف کج جعلی در لایپزیگ ریخته شده است.' },
    { title: 'کیف دیپلماتیک در ژنو', dateline: 'دوشنبه، ۱۹ نوامبر ۱۹۶۲ · ۰۸:۳۰ CET', location: 'ژنو، اسکله مون‌بلان', artifact: 'کیف پستی برزنتی با مهر سربی وارونه', transitDetail: 'قطار مستقیم بازل–ژنو (۲ ساعت و ۵۴ دقیقه)', leadIn: 'مه از روی دریاچه', openingRest: 'ژنو بالا می‌آمد که نادین اورل مهر سربی کیف وین را با نمونه ثبت‌شده ۱۱ ماه پیش تطبیق داد.' },
    { title: 'پیچ‌های آلپ بر فراز اینسبروک', dateline: 'دوشنبه، ۱۹ نوامبر ۱۹۶۲ · ۲۱:۱۵ CET', location: 'اینسبروک، جاده گذرگاه برنر', artifact: 'نقشه ناهمواری با خط تراز ۱۴۰۰ متر', transitDetail: 'قطار زوریخ–اینسبروک (۳ ساعت و ۵۵ دقیقه)', leadIn: 'برف روی عایق‌های خط', openingRest: 'تلفن می‌نشست و هنریک لیندهولم حساب کرد که خودروی پست پیش از ساعت ۲۲ به گذرگاه نمی‌رسد.' },
    { title: 'بازرسی اسکله رودخانه در پراگ', dateline: 'سه‌شنبه، ۲۰ نوامبر ۱۹۶۲ · ۱۳:۵۰ CET', location: 'پراگ، بایگانی ولتاوا', artifact: 'ستون سوم گمشده دفتر مثلث‌بندی دانوب', transitDetail: 'قطار سالزبورگ–لینتس–پراگ (۶ ساعت و ۴۰ دقیقه)', leadIn: 'بارج‌ها تکه‌های یخ را', openingRest: 'زیر پل‌های ولتاوا می‌راندند که مارتا کواچ کاغذ شفاف را روی دفتر سیلاب گذاشت و سه نقطه گمشده در یک خط قرار گرفتند.' },
    { title: 'تطبیق نهایی در مرز برلین', dateline: 'چهارشنبه، ۲۱ نوامبر ۱۹۶۲ · ۲۲:۵۰ CET', location: 'برلین، گذرگاه چارلی', artifact: 'دفتر کل شامل لوح مسی، نمونه چاپ و کلید رمز', transitDetail: 'قطار شبانه پراگ–درسدن–برلین (۷ ساعت و ۱۵ دقیقه)', leadIn: 'چراغ‌های قوسی خط‌های', openingRest: 'تیزی روی سنگ‌فرش خیس می‌کشیدند که هنریک لیندهولم دفتر جلدپارچه‌ای را بست؛ همه ساعت‌ها اکنون یکپارچه بودند.' },
  ],
  proseTemplates: {
    beat1a: (p, q, loc, _tr, art) => [
      `${p} برگه نقشه را روی میز بلوط در ${loc} پهن کرد و چهار گوشه آن را با وزنه برنجی نگه داشت. هر علامت مدادی در حاشیه با زمان ثبت‌شده در `,
      ` هماهنگ بود.`,
      ` در سوی دیگر، ${q} مقیاس نصف‌النهار را با ${art} سنجید و نشان داد انحراف ۴ ثانیه قوسی، عمق بندر را بیش از ۹۰ متر جابه‌جا می‌کند.`,
    ],
    beat1b: (p, q, _st) => [
      `${q} آرام گفت: «جعل یک نقشه کامل فوری شک‌برانگیز است؛ جعل یک ستون عمق بسیار پنهان‌تر می‌ماند.» ${p} اختلاف را با کد `,
      ` ثبت کرد و فرضیه پیشین `,
      `خطای نامشخص مسیر`,
      ` را خط زد و فشارسنج ایستگاه را تأیید کرد: `,
    ],
    beat2a: (p, _loc) => [
      `هیچ یادداشتی در دفتر بدون سند فیزیکی نوشته نمی‌شد. در کشوی پایینی دفتر `,
      ` سه رسید مهرشده به دست آمد که برای ${p} دو نسخه چاپی ثبت‌نشده پیش از ساعت زیر را آشکار کرد: `,
    ],
    beat2b: (q, _loc) => [
      `پس از بررسی صحافی، ${q} فهرست ایستگاه‌های دریافت‌کننده جدول بسامد را مرور کرد. در `,
      ` تنها دو کارمند کلید کشوی رمز را داشتند؛ بنابراین تغییر از درون انجام شده بود.`,
    ],
    beat3a: (p, loc, art) =>
      `پشت پنجره‌های بایگانی در ${loc} غروب فرارسید. ${p} ذره‌بین برنجی، دو میله موم و ${art} را پس از تطبیق با فهرست درون کیف ضدآب گذاشت.`,
    beat3b: (p, q) => [
      `پیش از حرکت، ${p} کارت تأیید کوتاهی نوشت و پشت جدول قطارها گذاشت تا ${q} پیش از سپیده‌دم از پایداری بسامد `,
      ` با سقف تضعیف `,
      ` و الزام امضای دوگانه مطمئن شود.`,
    ],
    beat4a: (q) => [
      `در مرور دوم نامه‌ها، ${q} عادت دقیق نویسنده را شناخت: در هر عبور مرزی، به جای اعداد رومی از ارقام خط‌دار (`,
      `) استفاده می‌کرد و زیر مهر گمرک خط نقطه‌چین می‌کشید.`,
    ],
    beat4b: (p, q) =>
      `${p} ذره‌بین را به سوی ${q} لغزاند و گفت: «فاصله دو سوی خط تیره در چاپ اصل وین یکسان است، اما در نسخه جعلی نامتوازن دیده می‌شود.»`,
    exp1: (p, loc, roman, s, idx, _art, _tr) => [
      `در دور بازرسی ${roman}.${s + 1}.${idx + 1}، ${p} کولیس را روی ۱۴ میلی‌متر بست و خطوط ساحلی ${loc} را بررسی کرد. کنار عدسی، `,
      ` قرار داشت و تطبیق دفتر جوهر با گمرک `,
      ` نشان داد تنها ۹۰ دقیقه فرصت برای چاپ و خشک کردن نسخه جعلی وجود داشته است.`,
    ],
    exp2: (q, s, _st) => [
      `${q} زیر چراغ سبز ستون ${s + 2} دفتر ایستگاه را خواند. این برگه نسبت‌های `,
      `حروف کلاسیک ۱۱ نقطه`,
      ` را حفظ کرده بود، اما یک حرف کج ۲ درجه انحراف داشت و ${q} کد بررسی `,
      ` را در دفترچه ثبت کرد.`,
    ],
    exp3: (p, loc) => [
      `بیرون از طاق‌های سنگی ${loc} شهر آرام بود. در سالن مطالعه هیچ تصمیمی بی‌سند گرفته نمی‌شد. با رسیدن سومین نسخه کاربنی، ${p} ثابت کرد پاک شدن یک ممیز، عدد `,
      ` را به `,
      ` تغییر داده است تا وزن دو لوح مسی پنهان بماند.`,
    ],
    exp4: (q, loc) =>
      `زمستان اروپای مرکزی حرکت قطارها را دشوار می‌کرد، اما ساعت یکپارچه تغییر نمی‌یافت. هر پیک از ${loc} باید گذرنامه، تعویض لکوموتیو و ۴۰ دقیقه گمرک را می‌گذراند. ${q} همه مراحل را با دقت ۱۵ دقیقه رسم کرد.`,
    exp5: (p, folio) => [
      `در حاشیه برگ ${folio}، ${p} نشانه‌ای هشت‌پر با جوهر نیلی یافت. او قطر آن (`,
      `) را اندازه گرفت و لب‌پریدگی شاخه شمال‌شرقی را در `,
      `دفتر شواهد پیوسته ثبت کرد.`,
    ],
    exp6: (q, _st) => [
      `در دقیقه ۲۰ هر ساعت، دستگاه تلگراف نوار باریکی بیرون می‌داد. ${q} نوار را برید و گروه‌های پنج‌رقمی را با کلید ایستگاه `,
      ` رمزگشایی کرد. پیام تأیید می‌کرد اداره رقیب ۶ ساعت زودتر صندوق را خالی کرده است.`,
    ],
  },
  plateCaptions: {
    'plate-01': { title: 'شکل I — بایگانی نقشه‌های وین', caption: 'عکس بایگانی با وضوح بالا از کشوهای سدر، پرگار برنجی و لوح مسی ۱۹۳۸.' },
    'plate-02': { title: 'شکل II — مه صبحگاهی اسکله تریسته', caption: 'عکس سیاه‌وسفید با کنتراست بالا از ستون‌های بندر و کشتی ساحلی.' },
    'plate-03': { title: 'شکل III — حروف سربی ریخته‌گری بازل', caption: 'عکس مستند ۴:۳ از حروف متحرک، میکرومتر برنجی و قالب مسی حکاکی‌شده.' },
    'plate-04': { title: 'شکل IV — قطار شبانه گوتهارد در مه آلپ', caption: 'عکس شبانه زیر سقف فلزی ایستگاه برای بررسی جزئیات سایه‌های تیره.' },
    'plate-05': { title: 'شکل V — دفتر جلدپارچه‌ای، ذره‌بین و مهر مومی', caption: 'عکس مربعی ۱:۱ از دفترچه خاکستری، ذره‌بین تاشو و مهر سرخ قطب‌نما.' },
  },
});

// VIETNAMESE (Latin script with heavy stacked diacritics: ệ, ầ, ử, ộ, ữ, ễ)
const VIETNAMESE_PACK = buildCompactPack({
  code: 'vi',
  bcp47: 'vi-VN',
  direction: 'ltr',
  title: 'Sổ Kinh Tuyến',
  subtitle: 'Biên niên sử bản đồ thời Chiến tranh Lạnh & chuẩn kiểm định chế bản đa định dạng',
  series: 'Tùng thư Lưu trữ Northbridge · Tập I',
  imprint: 'Nhà xuất bản Lưu trữ Northbridge, Zürich & Viên',
  edition: 'Ấn bản Kiểm thử Áp lực (RTF 1.9 / OOXML / ODF 1.3 / EPUB 3.0)',
  frontMatterLabel: 'Phần mở đầu',
  frontMatterTitle: 'Tóm lược Biên tập & Niên biểu',
  frontMatterSubheading: 'Chương trình Kiểm định Biên tập & Chuyển đổi Đa định dạng',
  frontMatterIntro:
    'là bản thảo kiểm thử văn học quy mô lớn bằng tiếng Việt nhằm đánh giá các bộ chuyển đổi RTF, DOCX, ODT, HTML, Markdown, văn bản thuần và EPUB 3.0 trước tổ hợp dấu thanh chồng tầng dày đặc (ệ, ầ, ử, ộ, ữ, ễ, ờ, đ), bảng lồng bảng, danh sách bốn cấp và chú thích hai chiều.',
  frontMatterRosterCaption: 'Bảng 0.1 — Nhân sự chủ chốt, thói quen nhận diện & trạm khởi hành',
  rosterHeaders: ['Nhân sự', 'Vai trò biên tập', 'Thói quen nhận diện', 'Trạm khởi hành'],
  chapterWord: 'Chương',
  appendixALabel: 'Phụ lục A',
  appendixATitle: 'Niên biểu Tổng hợp & Ma trận Bảng Lồng Nhau',
  appendixASubheading: 'A.1 Ma trận Kiểm thử Bảng Lồng Nhau & Gộp Ô',
  appendixAIntro:
    'Phụ lục này tổng hợp khóa mật mã, cửa khẩu đường sắt và bảng phụ lồng nhau để kiểm chứng khả năng bảo toàn gộp cột, gộp hàng và lặp tiêu đề bảng khi chuyển sang EPUB.',
  appendixATableCaption: 'Bảng A.1 — Ma trận Niên biểu & Mật mã Mười hai Trạm',
  appendixATableHeaders: ['Trạm', 'Mốc thời gian (CET)', 'Hiện vật chính & Bảng phụ', 'Mã kiểm tra'],
  appendixBLabel: 'Phụ lục B',
  appendixBTitle: 'Kiểm định Chữ Quốc ngữ, Dấu Chồng Tầng & Tương đương Định dạng',
  appendixBSubheading: 'B.1 Bàn thử nghiệm kiểu chữ nội dòng và tổ hợp dấu tiếng Việt',
  figurePrefix: 'Hình',
  tablePrefix: 'Bảng',
  footnotesHeading: 'Chú thích cuối chương',
  contentsHeading: 'Mục lục',
  reportClassEven: 'ĐIỆN TÍN LƯU TRỮ · MẬT',
  reportClassOdd: 'BÁO CÁO GIAO LIÊN · ĐÃ XÁC MINH',
  reportLabels: { from: 'TỪ: ', to: 'ĐẾN: ', subj: 'VỀ VIỆC: ', body: 'NỘI DUNG: ', redaction: 'BÔI ĐEN: ' },
  reportBodyTemplate: (t) =>
    `XÁC NHẬN QUÁ CẢNH (${t}). ĐÃ ĐỐI CHIẾU BA BẢN IN ĐỒNG VỚI BẢN THỬ XƯỞNG ĐÚC GỐC. PHÁT HIỆN HAI SAI LỆCH Ở CỘT ĐỘ SÂU IV. GIỮ NGUYÊN PHONG BÌ NIÊM PHONG ĐẾN KHI ĐỐI SOÁT CUỐI CÙNG.`,
  reportRedactionText: '[BÍ DANH GIAO LIÊN BỊ LƯỢC BỎ THEO QUY TRÌNH 7B]',
  letterSalutation: (n) => `Thân gửi ${n},`,
  letterPara1Parts: [
    'Tôi viết tay bức thư này trước khi người đưa tin đêm khóa túi vải bạt, bởi phòng điện báo địa phương giữ bản giấy than của mọi bức điện dài quá bốn mươi chữ. Cuộc giám định ',
    ' đã xác nhận nỗi lo lớn nhất của chúng ta: một người có quyền tiếp cận khuôn đúc gốc đã sửa chỉ số kinh tuyến trước khi ấn bản ven biển được đóng gáy.',
  ],
  letterPara2Parts: [
    'Hãy khâu chiếc chìa khóa đồng thứ hai vào lớp lót áo khoác và đừng tin bất kỳ bảng giờ tàu nào bỏ qua chặng dừng hải quan biên giới. Tôi sẽ gặp bạn tại trạm tiếp theo ghi trong ',
    ' ngay khi đối chiếu xong tờ in thử cuối cùng.',
  ],
  letterSignoff: 'Với sự thận trọng cao nhất,',
  listTitlePrefix: 'Phân cấp Kiểm định Tác nghiệp',
  listLabels: {
    audit: 'Kiểm toán lưu trữ sơ bộ',
    auditRest: (a) => `Kiểm tra độ nguyên vẹn vật lý của ${a} dưới ánh sáng xiên.`,
    paper: 'Giám định giấy và hình chìm',
    paperRest: 'Xác nhận giấy bông 115 g/m² với khoảng cách đường gân dọc 26,5 mm.',
    micro: 'Kiểm tra vi chế bản dấu Việt',
    microRest: 'Đối chiếu độ rõ nét của dấu chồng tầng (ệ, ầ, ử, ộ, ữ, ễ) và vị trí chú thích.',
    leaf: 'Cấp bốn — Điểm kiểm tra cuối cùng',
    leafRest: 'Ghi nhận sai lệch ở mức ±0,05 pt và loại bỏ ngay mọi bản sao chụp quang học.',
    cross: 'Cấp bốn — Đối chiếu hai mặt',
    crossRest: 'Kiểm tra độ khớp mặt trước–sau và vị trí số trang ở lề ngoài.',
    chrono: 'Đối soát mốc niên biểu',
    chronoRest: (t) => `So khớp hành trình (${t}) với đồng hồ thống nhất toàn bộ ba tập.`,
    custody: 'Quy trình bàn giao lưu giữ',
    custodyRest: (l) => `Ghi rõ bí danh hiện hành, tình trạng vật lý và khối lượng gói niêm phong trước khi rời ${l}.`,
    dual: 'Chữ ký kép bằng mực bền',
    dualRest: (p, q) => `Cả ${p} và ${q} cùng ký xác nhận lên hai bản biên nhận bằng mực sắt-gallic.`,
  },
  tableLabels: {
    caption: (n, l, s) => `Bảng ${n}.1 — Đối soát Niên biểu, Quá cảnh & Phương vị tại ${l} (${s})`,
    headers: ['Mã số', 'Sự kiện & Địa điểm', 'Chứng cứ & Bảng phụ', 'Thời lượng / Độ lệch'],
    nestedCaption: 'Bảng phụ: Sai lệch vi phương vị',
    nestedHeaders: ['Trục tọa độ', 'Độ lệch (giây cung)'],
    primary: 'Giám định chính — ',
    examined: (a) => `Đã kiểm tra ${a} và xác nhận dấu niêm phong chứng kiến.`,
    witness: 'Nhân chứng thứ hai — ',
    confirmedPrefix: 'Đã xác nhận ',
    chainLines: 'khoảng cách đường gân 26,5 mm',
    confirmedSuffix: ' và độ đậm mực khớp với tờ mẫu xưởng đúc IV.',
    merged: 'Tóm lược hành lang hợp nhất: ',
    onClock: 'ĐÚNG ĐỒNG HỒ',
  },
  quoteText:
    '“Trong một nhà in vận hành chuẩn mực, không có gì biến mất hoàn toàn. Ngay cả khi bộ chữ chì đã bị nấu chảy trở lại, dấu vết của nó vẫn còn nguyên trong sổ tiêu thụ mực và trọng lượng từng ram giấy bông ẩm.”',
  quoteAttrPrefix: '— Ghi chú bên lề của Tiến sĩ Tomas Berek, tờ kiểm kê',
  footnoteLabels: {
    anchor: (r, d, l, t) => `Mốc niên biểu Chương ${r}: ${d} · ${l}. Quá cảnh đã xác minh: ${t}.`,
    ref: (s, b) => `Tham chiếu lưu trữ (${s}/${String(b + 1).padStart(2, '0')}): khớp niên biểu chuẩn trong phạm vi ±2 phút.`,
    typo: 'Ghi chú chế bản: cỡ chữ 11 pt, giãn dòng 1,42×, bảo toàn đầy đủ tổ hợp dấu tiếng Việt.',
    custody: (a) => `Chuỗi lưu giữ: ${a} — giữ nguyên hiện trạng kể từ lần bàn giao trước.`,
    carto: 'Độ chính xác trắc địa: sai số tam giác σ = 0,018″ qua ba mốc chuẩn (xem Phụ lục A).',
    teletype: (s) => `Nguồn điện tín (${s}): băng đục lỗ Baudot năm kênh, giữ phông đơn cách.`,
    table: (n) => `Ghi chú Bảng ${n}.1: chú thích neo trong ô gộp để kiểm thử bộ chuyển đổi EPUB.`,
    list: 'Ghi chú đầu dòng: bốn ký hiệu Unicode riêng biệt (◆, ◇, ❧, ▸) qua bốn cấp.',
    scene: (s, sc, f) => `Xác minh biên tập (${s} · Cảnh ${sc}): đã đối chiếu với tờ lưu trữ ${f}.`,
    appA: 'Chú thích Phụ lục A trong bảng lồng nhau: kiểm tra liên kết quay lại hai chiều trên trình đọc EPUB.',
  },
  sceneSubheadings: [
    'Nguồn gốc lưu trữ & giám định giấy',
    'Lịch trình đường sắt & đối chiếu biên giới',
    'Kiểm toán bản in xưởng đúc chữ',
    'Tần số mật mã & trạm chuyển tiếp điện báo',
    'Bàn giao lưu giữ & giám sát hành lang',
    'Ghi chú lề trang & tính nhất quán hành vi',
    'So sánh tờ in thử tại nhà in',
    'Thư đêm & sổ nhật ký trạm',
    'Tam giác đạc phương vị bản đồ',
    'Kiểm tra chỉ khâu gáy & hình chìm',
    'Chênh lệch khối lượng túi ngoại giao',
    'Kiểm kê cuối cùng trước giờ khởi hành',
  ],
  chapters: [
    { title: 'Kiểm kê bản khắc đồng tại Ringstraße', dateline: 'Thứ Tư, 14 tháng 11 năm 1962 · 07:15 CET', location: 'Viên, Quận I', artifact: 'bản khắc đồng đo sâu Bắc Adriatic năm 1938', transitDetail: 'Tàu nhanh 412 rời ga Nam lúc 11:05 (4 giờ 35 phút tới Graz)', leadIn: 'Trước khi chuyến tàu điện', openingRest: 'đầu tiên lăn bánh trên đường ray phủ sương giá dọc đại lộ Ringstraße, Henrik Lindholm mở tủ bản đồ gỗ tuyết tùng và nhận ra dấu niêm phong đồng ở ngăn kéo thứ mười bốn đã bị xoay lệch một phần tư milimét.' },
    { title: 'Vận đơn hàng hóa tại ga nhánh Graz', dateline: 'Thứ Tư, 14 tháng 11 năm 1962 · 15:40 CET', location: 'Graz, Kho thung lũng Mur', artifact: 'vận đơn niêm phong sáp ghi hai trọng lượng bì trái ngược', transitDetail: 'Tàu hàng đêm 88 qua cửa khẩu Spielfeld (dừng hải quan 52 phút)', leadIn: 'Mưa đổ xuống mái sắt', openingRest: 'sân ga số 2 thành từng màn dày đặc trong khi Thanh tra Emil Varga đặt bản giấy than cạnh thước cặp đồng rồi lặng lẽ chỉ vào cột kilôgam đã bị cạo sửa.' },
    { title: 'Đo độ sâu ngoài khơi cầu tàu Molo Audace', dateline: 'Thứ Năm, 15 tháng 11 năm 1962 · 06:15 CET', location: 'Trieste, Khu cảng tự do', artifact: 'niên giám thủy triều khoét rỗng bọc vải xám đá', transitDetail: 'Tàu hơi nước ven bờ San Marco cập cầu 4 lúc 06:00; hải quan 25 phút', leadIn: 'Sương muối luồn qua', openingRest: 'những trụ neo đá tại Molo Audace khi Marta Kováč đếm bốn hồi còi dài từ tàu hải quan, xác nhận lệnh thông quan bị trì hoãn đúng mười tám phút.' },
    { title: 'Bản sao chụp thay thế tại Venice', dateline: 'Thứ Năm, 15 tháng 11 năm 1962 · 19:30 CET', location: 'Venice, Xưởng đóng sách Dorsoduro', artifact: 'bản rọi bạc bromide bị xén hẹp hơn mép gấp ba điểm', transitDetail: 'Tàu nhanh Rapido 19 từ Trieste đi Santa Lucia (2 giờ 8 phút)', leadIn: 'Dưới ánh đèn phòng tối', openingRest: 'màu hổ phách ở Dorsoduro, Tiến sĩ Tomas Berek nghiêng hai tờ giấy góc mười lăm độ để đường gân giấy bông phơi bày đâu là bản khắc đồng và đâu là bản chụp.' },
    { title: 'Toa giường nằm xuyên hầm Gotthard', dateline: 'Thứ Sáu, 16 tháng 11 năm 1962 · 02:10 CET', location: 'Hành lang đường sắt Chiasso–Airolo', artifact: 'biên lai toa ăn đục bốn chữ số vùng đường sắt', transitDetail: 'Tàu tốc hành đêm Gotthard (Milan–Zürich), qua hầm 14 phút', leadIn: 'Suốt chặng dừng hải quan', openingRest: 'Thụy Sĩ ở Chiasso, Henrik Lindholm đặt phẳng lòng bàn tay trái lên khóa đồng chiếc cặp da — thói quen lặng lẽ báo cho đồng nghiệp biết anh đang đếm bước chân ngoài hành lang tối.' },
    { title: 'Sổ két sắt trên đại lộ Bahnhofstraße', dateline: 'Thứ Sáu, 16 tháng 11 năm 1962 · 09:05 CET', location: 'Zürich, Khu hầm số III', artifact: 'sổ lưu giữ hai chìa tháng 10–11 năm 1962', transitDetail: 'Đến ga Zürich lúc 08:20 CET; đi bộ 18 phút', leadIn: 'Trong khu hầm thứ ba', openingRest: 'thoang thoảng mùi phoi gỗ tuyết tùng khô và dầu khoáng khi Nadine Orell mở trang chín mươi tư và lần theo một chữ ký được ký trước khi chủ nhân tới ba mươi sáu giờ.' },
    { title: 'Tần số điện báo trên bầu trời Bern', dateline: 'Thứ Bảy, 17 tháng 11 năm 1962 · 14:20 CET', location: 'Bern, Tổng đài Điện báo Liên bang', artifact: 'băng đục lỗ Baudot năm kênh dán nối tại khung 118', transitDetail: 'Tàu tốc hành Zürich–Bern (1 giờ 28 phút); tàu điện số 9', leadIn: 'Bên trong buồng cách âm', openingRest: 'của tổng đài liên bang, Marta Kováč kéo dải băng giấy màu ngà qua đầu đọc tay và đánh dấu chính xác giây tần số sóng mang tụt sáu kilocycle.' },
    { title: 'Hợp kim chữ chì tại xưởng đúc Basel', dateline: 'Chủ Nhật, 18 tháng 11 năm 1962 · 10:45 CET', location: 'Basel, Khu nhà in Kleinbasel', artifact: 'tờ in thử ép từ khuôn chữ Garamond 11 pt không đồng nhất', transitDetail: 'Tàu SBB Bern–Basel (1 giờ 12 phút); phà sông Rhine 6 phút', leadIn: 'Những thỏi chì pha antimon', openingRest: 'nguội dần trên bàn đúc trong lúc Tiến sĩ Tomas Berek soi kính lúp phát hiện chữ g in nghiêng trong bảng độ sâu giả được đúc tại Leipzig chứ không phải Basel.' },
    { title: 'Túi thư ngoại giao tại Geneva', dateline: 'Thứ Hai, 19 tháng 11 năm 1962 · 08:30 CET', location: 'Geneva, Bến cảng Mont-Blanc', artifact: 'túi thư vải bạt có dấu chì mang ký hiệu xưởng đúc ngược', transitDetail: 'Tàu chạy thẳng Basel–Geneva qua Biel (2 giờ 54 phút)', leadIn: 'Sương mù bốc lên từ mặt hồ', openingRest: 'Geneva thành từng dải mỏng chậm rãi khi Nadine Orell đối chiếu dấu chì của túi thư gửi từ Viên với khuôn đồng đã đăng ký tại bộ mười một tháng trước.' },
    { title: 'Những khúc cua dãy Alps trên Innsbruck', dateline: 'Thứ Hai, 19 tháng 11 năm 1962 · 21:15 CET', location: 'Innsbruck, Đường đèo Brenner', artifact: 'bản đồ địa hình bồi vải lanh khía dấu ở đường đồng mức 1.400 m', transitDetail: 'Tàu Arlberg Express Zürich–Innsbruck (3 giờ 55 phút)', leadIn: 'Tuyết phủ dày lên sứ cách điện', openingRest: 'đường dây điện thoại trên đèo Brenner khi Henrik Lindholm đối chiếu đồng hồ cây số với bảng giờ bỏ túi, tính ra xe bưu chính từ Bolzano không thể tới trước mười giờ đêm.' },
    { title: 'Cuộc kiểm toán bên bến sông Prague', dateline: 'Thứ Ba, 20 tháng 11 năm 1962 · 13:50 CET', location: 'Prague, Chi nhánh Lưu trữ Vltava', artifact: 'cột thứ ba thất lạc của sổ tam giác đạc sông Danube', transitDetail: 'Tàu Salzburg–Linz–Budějovice (6 giờ 40 phút gồm kiểm tra hộ chiếu)', leadIn: 'Những chiếc sà lan đẩy tảng băng', openingRest: 'xám dưới trụ cầu đá sông Vltava khi Marta Kováč đặt tờ giấy can lên sổ mực nước lũ thành phố và ba mốc tam giác bị mất lập tức thẳng hàng.' },
    { title: 'Cuộc đối soát cuối cùng tại ranh giới Berlin', dateline: 'Thứ Tư, 21 tháng 11 năm 1962 · 22:50 CET', location: 'Berlin, Cửa khẩu Sector Charlie', artifact: 'tập sổ chính gộp bản khắc đồng, tờ in thử và nhật ký mật mã', transitDetail: 'Tàu bưu chính đêm Prague–Dresden–Berlin (7 giờ 15 phút)', leadIn: 'Ánh đèn hồ quang kẻ những đường', openingRest: 'hình học sắc nét trên mặt đá lát ướt mưa khi Henrik Lindholm khép cuốn sổ bọc vải xám, biết chắc mọi phương vị và chặng dừng đều đã khớp trên một chiếc đồng hồ duy nhất.' },
  ],
  proseTemplates: {
    beat1a: (p, q, loc, _tr, art) => [
      `${p} trải tờ giấy can khảo sát lên mặt bàn gỗ sồi ở ${loc} và chặn bốn góc bằng quả cân đồng để độ ẩm không làm cong mép vải. Mọi dấu bút chì bên lề đều khớp với giờ đến đã xác nhận trong `,
      ` mà không bỏ sót một giờ nào giữa các cửa khẩu.`,
      ` Đối diện bên kia bàn, ${q} so thang đo kinh tuyến với ${art}, chứng minh độ lệch cố ý bốn giây cung làm sai lệch vị trí neo đậu hơn chín mươi mét.`,
    ],
    beat1b: (p, q, _st) => [
      `${q} khẽ gõ đầu thước xương lên số trang lẻ: “Kẻ thay cả tấm bản đồ sẽ bị nghi ngờ ngay lập tức; kẻ tinh vi giữ nguyên chế bản và chỉ sửa một cột độ sâu.” ${p} ghi sai lệch dưới mã `,
      ` rồi gạch bỏ giả thuyết cũ về `,
      `nhiễu hành lang chưa xác thực`,
      ` đồng thời chốt chỉ số khí áp tại trạm `,
    ],
    beat2a: (p, _loc) => [
      `Không mục ghi nào dựa trên suy đoán suông; mọi kết luận phải có dấu vết vật lý trên mặt giấy. Ở ngăn kéo dưới cùng văn phòng `,
      ` còn lưu ba biên lai đóng dấu và tờ đếm lượt ép giúp ${p} phát hiện hai bản in thử chưa đăng ký trước mốc `,
    ],
    beat2b: (q, _loc) => [
      `Sau phần kiểm tra đóng gáy, ${q} rà lại ma trận các trạm đã nhận bảng tần số chỉnh sửa. Chỉ hai nhân viên tại `,
      ` giữ chìa khóa ngăn kéo mật mã, chứng tỏ sửa đổi xuất phát từ ngay bên trong văn phòng khu vực.`,
    ],
    beat3a: (p, loc, art) =>
      `Ngoài khung cửa sổ kho lưu trữ ở ${loc}, hoàng hôn buông xuống các gờ đá. ${p} cất kính lúp đồng gập, hai thỏi sáp niêm phong và ${art} vào cặp vải dầu sau khi kiểm khớp từng mục.`,
    beat3b: (p, q) => [
      `Trước khi lên tàu, ${p} viết thẻ xác nhận ngắn bằng chữ in rõ nét rồi giắt sau lớp bìa bảng giờ tàu để ${q} khi tới trước rạng đông biết chắc máy phát dự phòng giữ tần số `,
      ` ở ngưỡng suy hao `,
      ` cùng yêu cầu chữ ký kép tại mọi cửa khẩu.`,
    ],
    beat4a: (q) => [
      `Trong lần đọc thứ hai tập thư từ, ${q} nhận ra thói quen kín đáo của người sao chép: mỗi lần chuyến hàng vượt biên giới Alps, ông ta thay số La Mã bằng chữ số gạch chân (`,
      `) và kẻ nét chấm dưới dấu hải quan — trùng khớp hoàn toàn với sổ cảng Trieste.`,
    ],
    beat4b: (p, q) =>
      `${p} đẩy kính lúp về phía ${q}: “Hãy nhìn khoảng trống quanh dấu gạch ngang; bản in gốc ở Viên giữ khoảng cách đều tăm tắp, còn tờ giả luôn để lộ khe hở lệch nhịp.”`,
    exp1: (p, loc, roman, s, idx, _art, _tr) => [
      `Ở vòng kiểm toán ${roman}.${s + 1}.${idx + 1}, ${p} đặt thước cặp chính xác mười bốn milimét và dò các đường bờ lưu trữ tại ${loc}. Cứ mỗi đường kinh tuyến thứ ba lại có gờ kép nhỏ cho thấy nét khắc vội. Cạnh thấu kính là `,
      ` vẫn còn vệt than chì ở mép; đối chiếu phiếu xuất mực với sổ hải quan `,
      ` cho thấy chỉ có đúng chín mươi phút để làm ẩm, ép in và sấy khô tờ giả trước giờ kiểm tra.`,
    ],
    exp2: (q, s, _st) => [
      `${q} cúi xuống dưới chụp đèn xanh rà cột ${s + 2} trong sổ trạm. Khác với ấn phẩm thương mại cẩu thả, tờ giấy này giữ đúng tỷ lệ `,
      `bộ chữ cổ điển 11 điểm`,
      ` cùng sự cân đối lề trang. Dẫu vậy, một chữ nghiêng bị lệch thêm hai độ đã bị phát hiện và ${q} ghi mã kiểm chứng `,
      ` vào sổ tay xưởng đúc.`,
    ],
    exp3: (p, loc) => [
      `Bên ngoài dãy vòm đá của ${loc}, phố đêm dần lắng lại. Trong phòng đọc giữ nguyên quy tắc nghiêm ngặt: không có chứng từ thì không kết luận. Chỉ tới khi bản giấy than thứ ba đến tay, ${p} mới chứng minh dấu phẩy bị tẩy đã biến `,
      ` thành `,
      ` nhằm che giấu trọng lượng hai bản khắc đồng trong kiện niên giám thường.`,
    ],
    exp4: (q, loc) =>
      `Thời tiết mùa đông Trung Âu làm phức tạp lịch trình nhưng không cho phép sai số thời gian. Mọi giao liên rời ${loc} chuyến sớm đều phải qua kiểm tra hộ chiếu, đổi đầu máy và bốn mươi phút hải quan. ${q} vẽ từng chặng lên giấy kẻ ô với độ chính xác mười lăm phút.`,
    exp5: (p, folio) => [
      `Ở lề tờ ${folio}, ${p} tìm thấy dấu hình học nhỏ — ngôi sao la bàn tám cánh in mực chàm. Anh đo đường kính (`,
      `) và ghi vết mẻ ở mũi đông bắc vào `,
      `Sổ đăng ký vật chứng liên hoàn.`,
    ],
    exp6: (q, _st) => [
      `Vào phút thứ hai mươi mỗi giờ, máy điện tín trong hốc tường vang lên đẩy ra dải băng giấy hẹp. ${q} xé gọn dải băng và giải mã các nhóm năm chữ số bằng bảng của trạm `,
      `. Bức điện xác nhận cơ quan đối thủ đã dọn hòm thư chết sớm hơn sáu tiếng trước khi lịch đoàn tàu mùa đông khép lại.`,
    ],
  },
  plateCaptions: {
    'plate-01': { title: 'Hình I — Kho Lưu trữ Bản đồ Ringstraße, Viên', caption: 'Ảnh lưu trữ độ phân giải cao chụp ngăn kéo gỗ tuyết tùng, compa đồng và bản khắc đồng năm 1938.' },
    'plate-02': { title: 'Hình II — Sương sớm trên cầu tàu Molo Audace, Trieste', caption: 'Ảnh đơn sắc tương phản cao chụp trụ neo đá và tàu hơi nước ven bờ trong màn sương biển.' },
    'plate-03': { title: 'Hình III — Khuôn chữ chì tại xưởng đúc Basel', caption: 'Ảnh tư liệu cận cảnh tỷ lệ 4:3 chụp chữ chì rời, panme đồng và khuôn đồng khắc.' },
    'plate-04': { title: 'Hình IV — Tàu tốc hành đêm Gotthard trong sương mù Alps', caption: 'Ảnh đường sắt ban đêm dưới mái vòm sắt tán đinh để kiểm định dải sắc độ vùng tối.' },
    'plate-05': { title: 'Hình V — Sổ bọc vải, kính lúp đồng và dấu niêm phong sáp', caption: 'Ảnh tĩnh vật vuông 1:1 chụp bìa vải xám đá, kính lúp gập và dấu sáp ngôi sao la bàn đỏ thẫm.' },
  },
});

// GREEK (Greek script, final sigma ς vs σ, Greek question mark ; and polytonic archival citations)
const GREEK_PACK = buildCompactPack({
  code: 'el',
  bcp47: 'el-GR',
  direction: 'ltr',
  title: 'Το Κατάστιχο του Μεσημβρινού',
  subtitle: 'Χαρτογραφικό χρονικό Ψυχρού Πολέμου & πρότυπο πολυμορφικής στοιχειοθεσίας',
  series: 'Αρχειακή Σειρά Μονογραφιών Northbridge · Τόμος I',
  imprint: 'Αρχειακές Εκδόσεις Northbridge, Ζυρίχη & Βιέννη',
  edition: 'Έκδοση Δοκιμής Αντοχής (RTF 1.9 / OOXML / ODF 1.3 / EPUB 3.0)',
  frontMatterLabel: 'Εισαγωγή',
  frontMatterTitle: 'Εκδοτικό Σημείωμα & Χρονολόγιο',
  frontMatterSubheading: 'Πρόγραμμα Εκδοτικής & Πολυμορφικής Επαλήθευσης',
  frontMatterIntro:
    'αποτελεί εκτενές λογοτεχνικό χειρόγραφο δοκιμής αντοχής στην ελληνική γλώσσα, σχεδιασμένο για τον έλεγχο μετατροπέων RTF, DOCX, ODT, HTML, Markdown, απλού κειμένου και EPUB 3.0 ως προς τη χρήση τελικού σίγμα (ς/σ), το ελληνικό ερωτηματικό (;), πολυτονικούς όρους (τοπογραφικὴ ἀκρίβεια), εμφωλευμένους πίνακες και αμφίδρομες υποσημειώσεις.',
  frontMatterRosterCaption: 'Πίνακας 0.1 — Κύριοι Συντελεστές, Χαρακτηριστικές Συνήθειες & Αρχικός Σταθμός',
  rosterHeaders: ['Συντελεστής', 'Εκδοτικός Ρόλος', 'Καταγεγραμμένη Συνήθεια', 'Αρχικός Σταθμός'],
  chapterWord: 'Κεφάλαιο',
  appendixALabel: 'Παράρτημα Α',
  appendixATitle: 'Γενικό Χρονολόγιο & Μήτρα Εμφωλευμένων Πινάκων',
  appendixASubheading: 'Α.1 Μήτρα Δοκιμής Εμφωλευμένων Πινάκων & Συγχώνευσης Κελιών',
  appendixAIntro:
    'Το παράρτημα συγκεντρώνει κλειδιά κρυπτογράφησης, σιδηροδρομικούς συνοριακούς σταθμούς και εμφωλευμένους υποπίνακες για την επαλήθευση της διατήρησης συγχωνεύσεων στηλών και γραμμών κατά τη μετατροπή σε EPUB.',
  appendixATableCaption: 'Πίνακας Α.1 — Γενική Χρονολογική & Κρυπτογραφική Μήτρα Δώδεκα Σταθμών',
  appendixATableHeaders: ['Σταθμός', 'Χρονοσφραγίδα (CET)', 'Κύριο Τεκμήριο & Υποπίνακας', 'Άθροισμα Ελέγχου'],
  appendixBLabel: 'Παράρτημα Β',
  appendixBTitle: 'Ελληνική Τυπογραφία, Τελικό Σίγμα & Ισοδυναμία Μορφών',
  appendixBSubheading: 'Β.1 Πάγκος δοκιμής ενσωματωμένων στυλ, πολυτονικού και Unicode',
  figurePrefix: 'Εικόνα',
  tablePrefix: 'Πίνακας',
  footnotesHeading: 'Υποσημειώσεις Κεφαλαίου',
  contentsHeading: 'Περιεχόμενα',
  reportClassEven: 'ΑΡΧΕΙΑΚΟ ΤΗΛΕΤΥΠΟ · ΠΕΡΙΟΡΙΣΜΕΝΟ',
  reportClassOdd: 'ΥΠΟΚΛΟΠΗ ΑΓΓΕΛΙΑΦΟΡΟΥ · ΕΠΙΒΕΒΑΙΩΜΕΝΟ',
  reportLabels: { from: 'ΑΠΟ: ', to: 'ΠΡΟΣ: ', subj: 'ΘΕΜΑ: ', body: 'ΚΕΙΜΕΝΟ: ', redaction: 'ΔΙΑΓΡΑΦΗ: ' },
  reportBodyTemplate: (t) =>
    `ΔΙΕΛΕΥΣΗ ΕΠΙΒΕΒΑΙΩΘΗΚΕ (${t}). ΤΡΙΑ ΧΑΛΚΙΝΑ ΔΟΚΙΜΙΑ ΣΥΓΚΡΙΘΗΚΑΝ ΜΕ ΤΟ ΑΡΧΙΚΟ ΧΥΤΗΡΙΟ. ΕΝΤΟΠΙΣΤΗΚΑΝ ΔΥΟ ΑΝΩΜΑΛΙΕΣ ΣΤΗ ΣΤΗΛΗ ΒΑΘΟΥΣ IV. ΠΟΙΟΣ ΑΛΛΟΙΩΣΕ ΤΟΝ ΑΡΙΘΜΟ ΤΟΥ ΜΕΣΗΜΒΡΙΝΟΥ; ΔΙΑΤΗΡΗΣΤΕ ΤΟΝ ΣΦΡΑΓΙΣΜΕΝΟ ΦΑΚΕΛΟ.`,
  reportRedactionText: '[ΨΕΥΔΩΝΥΜΟ ΑΓΓΕΛΙΑΦΟΡΟΥ ΑΦΑΙΡΕΘΗΚΕ ΚΑΤΑ ΤΟ ΠΡΩΤΟΚΟΛΛΟ 7Β]',
  letterSalutation: (n) => `Αγαπητή ${n},`,
  letterPara1Parts: [
    'Σου γράφω ιδιοχείρως προτού ο νυχτερινός αγγελιαφόρος σφραγίσει τον σάκο, καθώς το τοπικό τηλεγραφείο κρατά αντίγραφο κάθε δελτίου άνω των σαράντα λέξεων. Η εξέταση του τεκμηρίου «',
    '» επιβεβαίωσε τους φόβους μας: ποιος άλλος είχε πρόσβαση στις αρχικές μήτρες ώστε να μετακινήσει τον μεσημβρινό πριν τη βιβλιοδεσία;',
  ],
  letterPara2Parts: [
    'Κράτησε το δεύτερο ορειχάλκινο κλειδί ραμμένο στη φόδρα του παλτού και μην εμπιστεύεσαι δρομολόγιο που παραλείπει τον τελωνειακό έλεγχο. Θα σε συναντήσω στον επόμενο σταθμό του «',
    '» αμέσως μόλις αντιπαραβάλω το τελευταίο δοκίμιο.',
  ],
  letterSignoff: 'Με τη μέγιστη προσοχή,',
  listTitlePrefix: 'Ιεραρχία Επιχειρησιακής Επαλήθευσης',
  listLabels: {
    audit: 'Πρωτογενής αρχειακός έλεγχος',
    auditRest: (a) => `Ελέγξτε τη φυσική ακεραιότητα του «${a}» υπό πλάγιο φωτισμό.`,
    paper: 'Εξέταση χαρτιού και υδατογραφήματος',
    paperRest: 'Επιβεβαιώστε βαμβακερό χαρτί 115 g/m² με κάθετες γραμμές αλυσίδας 26,5 mm.',
    micro: 'Μικροτυπογραφικός έλεγχος ελληνικών',
    microRest: 'Ελέγξτε την ορθή χρήση τελικού σίγμα (ς έναντι σ), το ερωτηματικό (;) και τη «τοπογραφικὴ ἀκρίβεια».',
    leaf: 'Τέταρτο επίπεδο — Τελικός έλεγχος',
    leafRest: 'Καταγράψτε αποκλίσεις ±0,05 pt και απορρίψτε κάθε φωτογραφική αναπαραγωγή.',
    cross: 'Τέταρτο επίπεδο — Διπλή αντιπαραβολή',
    crossRest: 'Ελέγξτε τη σύμπτωση αντικριστών σελίδων και τη θέση της αρίθμησης στα εξωτερικά περιθώρια.',
    chrono: 'Έλεγχος χρονολογικής άγκυρας',
    chronoRest: (t) => `Αντιπαραβάλετε τη διαδρομή (${t}) με το ενιαίο ωρολόγιο της τριλογίας.`,
    custody: 'Πρωτόκολλο παράδοσης φύλαξης',
    custodyRest: (l) => `Καταγράψτε ψευδώνυμα, φυσική κατάσταση και βάρος σφραγισμένου δέματος πριν την αναχώρηση από ${l}.`,
    dual: 'Μόνιμη διπλή υπογραφή',
    dualRest: (p, q) => `Τόσο ο/η ${p} όσο και ο/η ${q} υπογράφουν και τα δύο αντίτυπα με ανεξίτηλη μελάνη.`,
  },
  tableLabels: {
    caption: (n, l, s) => `Πίνακας ${n}.1 — Επαλήθευση Χρονολογίου, Διέλευσης & Αζιμουθίων: ${l} (${s})`,
    headers: ['Κωδικός', 'Συμβάν & Τοποθεσία', 'Τεκμήριο & Υποπίνακας', 'Χρόνος / Απόκλιση'],
    nestedCaption: 'Υποπίνακας: Μικροαποκλίσεις αζιμουθίου',
    nestedHeaders: ['Άξονας', 'Διαφορά (δεύτερα τόξου)'],
    primary: 'Πρωτογενής έλεγχος — ',
    examined: (a) => `Εξετάστηκε το «${a}» και επαληθεύτηκε η σφραγίδα μάρτυρα.`,
    witness: 'Δευτερεύων μάρτυρας — ',
    confirmedPrefix: 'Επιβεβαιώθηκαν ',
    chainLines: 'οι αποστάσεις γραμμών 26,5 mm',
    confirmedSuffix: ' και η πυκνότητα μελάνης έναντι του δοκιμίου IV.',
    merged: 'Ενιαία σύνοψη διαδρόμου: ',
    onClock: 'ΕΝΤΟΣ ΩΡΟΛΟΓΙΟΥ',
  },
  quoteText:
    '«Σε ένα άρτια οργανωμένο τυπογραφείο τίποτα δεν εξαφανίζεται ολοσχερώς. Ακόμη κι όταν τα μολύβδινα στοιχεία λιώσουν ξανά, το ίχνος τους παραμένει στο βιβλίο μελάνης και στο βάρος του νωπού βαμβακερού χαρτιού.»',
  quoteAttrPrefix: '— Σχόλιο περιθωρίου του Δρ. Τόμας Μπέρεκ, φύλλο απογραφής',
  footnoteLabels: {
    anchor: (r, d, l, t) => `Χρονολογική άγκυρα Κεφαλαίου ${r}: ${d} · ${l}. Επαληθευμένη διέλευση: ${t}.`,
    ref: (s, b) => `Αρχειακή παραπομπή (${s}/${String(b + 1).padStart(2, '0')}): συμφωνία ±2 λεπτών με το ενιαίο χρονολόγιο.`,
    typo: 'Τυπογραφική σημείωση: σώμα 11 pt, διάστιχο 1,42×, έλεγχος τελικού ς και ελληνικού ερωτηματικού (;).',
    custody: (a) => `Αλυσίδα φύλαξης: ${a} — αμετάβλητη από την προηγούμενη παράδοση.`,
    carto: 'Γεωδαιτική ακρίβεια (τοπογραφικὴ ἀκρίβεια): υπόλοιπο τριγωνισμού σ = 0,018″ (βλ. Παράρτημα Α).',
    teletype: (s) => `Πηγή τηλετύπου (${s}): πεντακάναλη ταινία Baudot σε μονοδιάστατη γραμματοσειρά.`,
    table: (n) => `Σημείωση Πίνακα ${n}.1: υποσημείωση εντός συγχωνευμένου κελιού για δοκιμή EPUB.`,
    list: 'Σημείωση κουκκίδων: τέσσερα διακριτά σύμβολα Unicode (◆, ◇, ❧, ▸) σε τέσσερα επίπεδα.',
    scene: (s, sc, f) => `Εκδοτική επαλήθευση (${s} · Σκηνή ${sc}): αντιπαραβολή με το φύλλο ${f}.`,
    appA: 'Υποσημείωση Παραρτήματος Α σε εμφωλευμένο πίνακα: ελέγξτε την αμφίδρομη επιστροφή στο EPUB.',
  },
  sceneSubheadings: [
    'Αρχειακή προέλευση & εξέταση χαρτιού',
    'Σιδηροδρομικό πρόγραμμα & συνοριακός έλεγχος',
    'Έλεγχος δοκιμίων στοιχειοχυτηρίου',
    'Συχνότητες κρυπτογράφησης & τηλεγραφικά ρελέ',
    'Παράδοση φύλαξης & επιτήρηση διαδρόμου',
    'Περιθωριακές σημειώσεις & συνέχεια χαρακτήρων',
    'Σύγκριση τυπογραφικών δοκιμίων',
    'Νυχτερινή επιστολή & ημερολόγιο σταθμού',
    'Χαρτογραφικός τριγωνισμός αζιμουθίων',
    'Έλεγχος ραφής & υδατογραφημάτων',
    'Απόκλιση βάρους διπλωματικού σάκου',
    'Τελική απογραφή σταθμού πριν την αναχώρηση',
  ],
  chapters: [
    { title: 'Η απογραφή των χάλκινων πλακών στη Ρίνγκστρασε', dateline: 'Τετάρτη, 14 Νοεμβρίου 1962 · 07:15 CET', location: 'Βιέννη, Α΄ Διαμέρισμα', artifact: 'χαραγμένη χάλκινη πλάκα βυθομετρίας Βόρειας Αδριατικής 1938', transitDetail: 'Ταχεία 412 από Νότιο Σταθμό 11:05 (4 ώρες 35 λεπτά έως Γκρατς)', leadIn: 'Προτού το πρώτο πρωινό', openingRest: 'τραμ κυλήσει στις παγωμένες ράγες της Ρίνγκστρασε, ο Χένρικ Λίντχολμ ξεκλείδωσε το κέδρινο ερμάριο χαρτών και διαπίστωσε ότι η ορειχάλκινη σφραγίδα του δέκατου τέταρτου συρταριού είχε στραφεί κατά ένα τέταρτο του χιλιοστού.' },
    { title: 'Οι φορτωτικές του σταθμού Γκρατς', dateline: 'Τετάρτη, 14 Νοεμβρίου 1962 · 15:40 CET', location: 'Γκρατς, Αποθήκη κοιλάδας Μουρ', artifact: 'σφραγισμένη φορτωτική με δύο αντικρουόμενα απόβαρα', transitDetail: 'Νυχτερινή εμπορική αμαξοστοιχία 88 μέσω Σπίλφελντ (τελωνείο 52 λεπτά)', leadIn: 'Η βροχή χτυπούσε τη', openingRest: 'σιδερένια στέγη της δεύτερης αποβάθρας καθώς ο επιθεωρητής Εμίλ Βάργκα τοποθετούσε το αντίγραφο καρμπόν δίπλα στον διαβήτη και έδειχνε σιωπηλά τη διορθωμένη στήλη κιλών.' },
    { title: 'Βυθομετρήσεις έξω από το Μόλο Αουντάτσε', dateline: 'Πέμπτη, 15 Νοεμβρίου 1962 · 06:15 CET', location: 'Τεργέστη, Ελεύθερος Λιμένας', artifact: 'κούφιο ναυτικό αλμανάκ παλιρροιών με σχιστόλιθο πανί', transitDetail: 'Παράκτιο ατμόπλοιο Σαν Μάρκο προβλήτα 4 στις 06:00· τελωνείο 25 λεπτά', leadIn: 'Αλμυρή ομίχλη γλιστρούσε', openingRest: 'ανάμεσα στις πέτρινες δέστρες του Μόλο Αουντάτσε ενώ η Μάρτα Κόβατς μετρούσε τέσσερα μακρά σφυρίγματα του τελωνειακού σκάφους που επιβεβαίωναν καθυστέρηση δεκαοκτώ λεπτών.' },
    { title: 'Το φωτογραφικό αντίγραφο στη Βενετία', dateline: 'Πέμπτη, 15 Νοεμβρίου 1962 · 19:30 CET', location: 'Βενετία, Βιβλιοδετείο Ντορσοντούρο', artifact: 'εκτύπωση βρωμιούχου αργύρου κομμένη τρεις στιγμές στενότερα', transitDetail: 'Απευθείας ταχεία Rapido 19 Τεργέστη–Βενετία Σάντα Λουτσία (2 ώρες 8 λεπτά)', leadIn: 'Κάτω από το κεχριμπαρένιο φως', openingRest: 'του εργαστηρίου Ντορσοντούρο, ο Δρ. Τόμας Μπέρεκ έγειρε τα δύο φύλλα κατά δεκαπέντε μοίρες ώσπου οι γραμμές του βαμβακερού χαρτιού πρόδωσαν ποιο ήταν φωτογραφημένο.' },
    { title: 'Η νυχτερινή κλινάμαξα στη σήραγγα Γκόταρντ', dateline: 'Παρασκευή, 16 Νοεμβρίου 1962 · 02:10 CET', location: 'Σιδηροδρομικός διάδρομος Κιάσο–Αϊρόλο', artifact: 'απόδειξη εστιατορίου τρυπημένη με τετραψήφιο κωδικό ζώνης', transitDetail: 'Νυχτερινή ταχεία Γκόταρντ (Μιλάνο–Ζυρίχη), διέλευση σήραγγας 14 λεπτά', leadIn: 'Κατά τη στάση του ελβετικού', openingRest: 'τελωνείου στο Κιάσο, ο Χένρικ Λίντχολμ κράτησε την αριστερή του παλάμη επίπεδη πάνω στο ορειχάλκινο κούμπωμα — η ήρεμη συνήθεια που έδειχνε ότι μετρούσε βήματα στον σκοτεινό διάδρομο.' },
    { title: 'Το βιβλίο θυρίδων στη Μπάνχοφστρασε', dateline: 'Παρασκευή, 16 Νοεμβρίου 1962 · 09:05 CET', location: 'Ζυρίχη, Παράρτημα Θυρίδων III', artifact: 'μητρώο διπλού κλειδιού Οκτωβρίου–Νοεμβρίου 1962', transitDetail: 'Άφιξη Ζυρίχη 08:20 CET· πεζή διαδρομή 18 λεπτά', leadIn: 'Στο τρίτο παράρτημα θυρίδων', openingRest: 'μύριζε ξηρό πριονίδι κέδρου και ορυκτέλαιο όταν η Ναντίν Ορέλ άνοιξε τη σελίδα ενενήντα τέσσερα και έδειξε μια υπογραφή που προηγούνταν κατά τριάντα έξι ώρες.' },
    { title: 'Τηλεγραφικές συχνότητες πάνω από τη Βέρνη', dateline: 'Σάββατο, 17 Νοεμβρίου 1962 · 14:20 CET', location: 'Βέρνη, Ομοσπονδιακός Τηλεγραφικός Κόμβος', artifact: 'πεντακάναλη διάτρητη ταινία Baudot κολλημένη στο καρέ 118', transitDetail: 'Ταχεία Ζυρίχη–Βέρνη (1 ώρα 28 λεπτά)· τραμ 9', leadIn: 'Μέσα στον ηχομονωμένο θάλαμο', openingRest: 'του κόμβου η Μάρτα Κόβατς πέρασε τη χάρτινη ταινία από τον χειροκίνητο αναγνώστη και σημείωσε το ακριβές δευτερόλεπτο που η συχνότητα έπεσε κατά έξι χιλιόκυκλους.' },
    { title: 'Κράμα στοιχείων στο χυτήριο της Βασιλείας', dateline: 'Κυριακή, 18 Νοεμβρίου 1962 · 10:45 CET', location: 'Βασιλεία, Συνοικία τυπογραφείων Κλάινμπαζελ', artifact: 'δοκίμιο τυπωμένο από ανομοιόμορφες μήτρες Garamond 11 pt', transitDetail: 'Ταχεία SBB Βέρνη–Βασιλεία (1 ώρα 12 λεπτά)· πορθμείο Ρήνου 6 λεπτά', leadIn: 'Ράβδοι μολύβδου και αντιμονίου', openingRest: 'κρύωναν στον πάγκο χύτευσης καθώς ο Δρ. Τόμας Μπέρεκ εντόπισε με τον μεγεθυντικό φακό ένα πλάγιο στοιχείο χυτευμένο στη Λειψία και όχι στη Βασιλεία.' },
    { title: 'Ο διπλωματικός σάκος της Γενεύης', dateline: 'Δευτέρα, 19 Νοεμβρίου 1962 · 08:30 CET', location: 'Γενεύη, Προκυμαία Μον-Μπλαν', artifact: 'πάνινος ταχυδρομικός σάκος με ανεστραμμένη μολύβδινη σφραγίδα', transitDetail: 'Απευθείας συρμός Βασιλεία–Γενεύη (2 ώρες 54 λεπτά)', leadIn: 'Ομίχλη υψωνόταν από τη λίμνη', openingRest: 'της Γενεύης σε αργές λωρίδες ενώ η Ναντίν Ορέλ συνέκρινε τη μολύβδινη σφραγίδα του σάκου της Βιέννης με τη μήτρα που είχε καταχωριστεί πριν έντεκα μήνες.' },
    { title: 'Αλπικές στροφές πάνω από το Ίνσμπρουκ', dateline: 'Δευτέρα, 19 Νοεμβρίου 1962 · 21:15 CET', location: 'Ίνσμπρουκ, Οδός περάσματος Μπρένερ', artifact: 'τοπογραφικός χάρτης επενδεδυμένος με λινό χαραγμένος στα 1.400 μ.', transitDetail: 'Ταχεία Άρλμπεργκ Ζυρίχη–Ίνσμπρουκ (3 ώρες 55 λεπτά)', leadIn: 'Χιόνι συσσωρευόταν στους', openingRest: 'μονωτήρες του περάσματος Μπρένερ καθώς ο Χένρικ Λίντχολμ υπολόγιζε με το χιλιομετρητή ότι το ταχυδρομικό όχημα από το Μπολτσάνο δεν μπορούσε να φτάσει πριν τις δέκα το βράδυ.' },
    { title: 'Έλεγχος στην προκυμαία της Πράγας', dateline: 'Τρίτη, 20 Νοεμβρίου 1962 · 13:50 CET', location: 'Πράγα, Παράρτημα Αρχείου Μολδάβα', artifact: 'η χαμένη τρίτη στήλη του βιβλίου τριγωνισμού του Δούναβη', transitDetail: 'Σιδηρόδρομος Σάλτσμπουργκ–Λιντς–Πράγα (6 ώρες 40 λεπτά)', leadIn: 'Φορτηγίδες έσπρωχναν πλάκες', openingRest: 'γκρίζου πάγου κάτω από τις γέφυρες του Μολδάβα όταν η Μάρτα Κόβατς ακούμπησε το ριζόχαρτο πάνω στο βιβλίο πλημμυρών και τρία χαμένα σημεία ευθυγραμμίστηκαν.' },
    { title: 'Η τελική επαλήθευση στο όριο του Βερολίνου', dateline: 'Τετάρτη, 21 Νοεμβρίου 1962 · 22:50 CET', location: 'Βερολίνο, Σημείο Ελέγχου Τσάρλι', artifact: 'ο κύριος τόμος με τη χάλκινη πλάκα, το δοκίμιο και το κρυπτολόγιο', transitDetail: 'Νυχτερινή ταχυδρομική Πράγα–Δρέσδη–Βερολίνο (7 ώρες 15 λεπτά)', leadIn: 'Οι λαμπτήρες τόξου χάραζαν', openingRest: 'αιχμηρές γεωμετρικές γραμμές στο βρεγμένο λιθόστρωτο καθώς ο Χένρικ Λίντχολμ έκλεινε το πανόδετο κατάστιχο, βέβαιος ότι κάθε αζιμούθιο υπάκουε σε ένα ενιαίο ρολόι.' },
  ],
  proseTemplates: {
    beat1a: (p, q, loc, _tr, art) => [
      `Ο/Η ${p} άπλωσε το ριζόχαρτο αποτύπωσης στο δρύινο τραπέζι στην περιοχή ${loc} και στερέωσε τις γωνίες με τέσσερα ορειχάλκινα βάρη. Κάθε σημείωση με μολύβι στο περιθώριο αντιστοιχούσε σε επιβεβαιωμένη άφιξη εντός `,
      ` χωρίς καμία αδικαιολόγητη ώρα ανάμεσα στα σύνορα.`,
      ` Απέναντι, ο/η ${q} σύγκρινε την κλίμακα του μεσημβρινού με το «${art}», αποδεικνύοντας ότι απόκλιση τεσσάρων δευτέρων τόξου μετατοπίζει τα αγκυροβόλια πάνω από ενενήντα μέτρα.`,
    ],
    beat1b: (p, q, _st) => [
      `Ο/Η ${q} χτύπησε απαλά τον αριθμό της σελίδας: «Ποιος αντικαθιστά ολόκληρο χάρτη κινώντας αμέσως υποψίες; Ο ικανότερος διατηρεί τη στοιχειοθεσία και αλλοιώνει μία μόνο στήλη βάθους.» Ο/Η ${p} κατέγραψε τη διαφορά στον κωδικό `,
      ` και διέγραψε την προηγούμενη υπόθεση περί `,
      `ανεπιβεβαίωτου θορύβου διαδρόμου`,
      ` επικυρώνοντας τη βαρομετρική ένδειξη του σταθμού `,
    ],
    beat2a: (p, _loc) => [
      `Καμία εγγραφή δεν στηρίχθηκε σε φήμες· κάθε συμπέρασμα απαιτούσε απτό ίχνος στο χαρτί. Στο κάτω συρτάρι του γραφείου `,
      ` βρέθηκαν τρεις σφραγισμένες αποδείξεις που αποκάλυψαν στον/στην ${p} δύο αδήλωτα δοκίμια πριν τις `,
    ],
    beat2b: (q, _loc) => [
      `Μετά τον έλεγχο βιβλιοδεσίας, ο/η ${q} εξέτασε τον πίνακα σταθμών που έλαβαν τις τροποποιημένες συχνότητες. Μόνο δύο υπάλληλοι στην τοποθεσία `,
      ` κατείχαν κλειδί του συρταριού κρυπτογράφησης, αποδεικνύοντας εσωτερική παρέμβαση.`,
    ],
    beat3a: (p, loc, art) =>
      `Έξω από τα παράθυρα του αρχείου (${loc}) το σούρουπο έπεφτε στα πέτρινα γείσα. Ο/Η ${p} φύλαξε τον πτυσσόμενο φακό, δύο ράβδους κεριού και το «${art}» στον αδιάβροχο φάκελο έπειτα από πλήρη έλεγχο.`,
    beat3b: (p, q) => [
      `Πριν την αναχώρηση, ο/η ${p} έγραψε μια σύντομη κάρτα επιβεβαίωσης πίσω από το δρομολόγιο, ώστε ο/η ${q} πριν την αυγή να γνωρίζει πως ο εφεδρικός πομπός κρατά τη συχνότητα `,
      ` με όριο εξασθένησης `,
      ` και υποχρεωτική διπλή υπογραφή σε κάθε συνοριακή διέλευση.`,
    ],
    beat4a: (q) => [
      `Στη δεύτερη ανάγνωση της αλληλογραφίας, ο/η ${q} παρατήρησε μια σταθερή συνήθεια: σε κάθε αλπική διέλευση ο γραφέας αντικαθιστούσε τους λατινικούς αριθμούς με υπογραμμισμένους αραβικούς (`,
      `) και χάραζε διακεκομμένη γραμμή κάτω από τη σφραγίδα τελωνείου — το ίδιο αποτύπωμα του λιμανιού της Τεργέστης.`,
    ],
    beat4b: (p, q) =>
      `Ο/Η ${p} έσπρωξε τον φακό προς τον/την ${q}: «Πρόσεξε τα κενά γύρω από την παύλα· γιατί οι πλαστές σελίδες προδίδουν πάντα ανισόρροπη αραιογράφηση σε σχέση με τη Βιέννη;»`,
    exp1: (p, loc, roman, s, idx, _art, _tr) => [
      `Στον κύκλο ελέγχου ${roman}.${s + 1}.${idx + 1}, ο/η ${p} ρύθμισε το παχύμετρο στα δεκατέσσερα χιλιοστά και παρακολούθησε τις ακτογραμμές του αρχείου (${loc}). Δίπλα στον φακό βρισκόταν το «`,
      `» με ίχνη γραφίτη· η σύγκριση με το τελωνειακό ημερολόγιο (`,
      `) άφηνε περιθώριο μόλις ενενήντα λεπτών για την εκτύπωση και το στέγνωμα της πλαστής σελίδας.`,
    ],
    exp2: (q, s, _st) => [
      `Ο/Η ${q} έσκυψε κάτω από τη πράσινη λάμπα ελέγχοντας τη στήλη ${s + 2}. Παρότι το φύλλο τηρούσε τις αναλογίες `,
      `κλασικών στοιχείων 11 στιγμών`,
      `, ένα πλάγιο στοιχείο απέκλινε κατά δύο μοίρες· ο/η ${q} σημείωσε τον κωδικό `,
      ` στο τετράδιο του χυτηρίου.`,
    ],
    exp3: (p, loc) => [
      `Έξω από τις πέτρινες στοές (${loc}) η νυχτερινή κίνηση κόπασε. Στο αναγνωστήριο ίσχυε αυστηρός κανόνας: κανένα συμπέρασμα χωρίς τεκμήριο. Μόνο με το τρίτο αντίγραφο καρμπόν ο/η ${p} απέδειξε ότι μια σβησμένη υποδιαστολή μετέτρεψε τα `,
      ` σε `,
      ` για να αποκρύψει το βάρος δύο χάλκινων πλακών μέσα σε απλά αλμανάκ.`,
    ],
    exp4: (q, loc) =>
      `Ο χειμερινός καιρός της Κεντρικής Ευρώπης δυσκόλευε τα δρομολόγια χωρίς να επιτρέπει αποκλίσεις από το ενιαίο ρολόι. Κάθε αγγελιαφόρος από την περιοχή ${loc} αντιμετώπιζε έλεγχο διαβατηρίων, αλλαγή μηχανής και σαράντα λεπτά τελωνείου. Ο/Η ${q} σχεδίασε κάθε στάδιο με ακρίβεια τετάρτου.`,
    exp5: (p, folio) => [
      `Στο περιθώριο του φύλλου ${folio}, ο/η ${p} εντόπισε ένα μικροσκοπικό οκτάκτινο αστέρι πυξίδας σε ινδική μελάνη. Μέτρησε τη διάμετρο (`,
      `) και κατέγραψε την αμυχή στη βορειοανατολική ακτίνα στο `,
      `Μητρώο Διαρκών Τεκμηρίων.`,
    ],
    exp6: (q, _st) => [
      `Στο εικοστό λεπτό κάθε ώρας το τηλέτυπο χτυπούσε προωθώντας τη στενή χάρτινη ταινία. Ο/Η ${q} έκοψε την ταινία και αποκρυπτογράφησε τις πενταψήφιες ομάδες με τον πίνακα του σταθμού `,
      `. Το μήνυμα επιβεβαίωνε ότι η ανταγωνιστική υπηρεσία άδειασε το σημείο παράδοσης έξι ώρες νωρίτερα.`,
    ],
  },
  plateCaptions: {
    'plate-01': { title: 'Εικόνα I — Χαρτογραφικό Αρχείο Ρίνγκστρασε, Βιέννη', caption: 'Αρχειακή φωτογραφία υψηλής ανάλυσης των κέδρινων συρταριών, του ορειχάλκινου διαβήτη και της χάλκινης πλάκας του 1938.' },
    'plate-02': { title: 'Εικόνα II — Πρωινή ομίχλη στο Μόλο Αουντάτσε, Τεργέστη', caption: 'Μονόχρωμη φωτογραφία υψηλής αντίθεσης των πέτρινων δεστρών και του παράκτιου ατμόπλοιου.' },
    'plate-03': { title: 'Εικόνα III — Μολύβδινες μήτρες στο χυτήριο Βασιλείας', caption: 'Ντοκιμαντερίστικη λήψη 4:3 κινητών στοιχείων, ορειχάλκινου μικρομέτρου και χαραγμένης χάλκινης μήτρας.' },
    'plate-04': { title: 'Εικόνα IV — Νυχτερινή ταχεία Γκόταρντ στην αλπική ομίχλη', caption: 'Βραδινή σιδηροδρομική φωτογραφία υπό τη μεταλλική στέγη για έλεγχο σκιερών διαβαθμίσεων.' },
    'plate-05': { title: 'Εικόνα V — Πανόδετο κατάστιχο, ορειχάλκινος φακός & κέρινη σφραγίδα', caption: 'Τετράγωνη αρχειακή νεκρή φύση 1:1 του γκρίζου τόμου, του πτυσσόμενου φακού και της κόκκινης σφραγίδας.' },
  },
});

// PORTUGUESE (pt-BR Latin baseline with Brazilian accents & cedilla)
const PORTUGUESE_PACK = buildCompactPack({
  code: 'pt',
  bcp47: 'pt-BR',
  direction: 'ltr',
  title: 'O Livro-Razão do Meridiano',
  subtitle: 'Crônica Cartográfica da Guerra Fria & Padrão Tipográfico Multiformato',
  series: 'Série de Monografias Arquivísticas Northbridge · Volume I',
  imprint: 'Imprensa Arquivística Northbridge, Zurique & Viena',
  edition: 'Edição de Referência de Estresse (RTF 1.9 / OOXML / ODF 1.3 / EPUB 3.0)',
  frontMatterLabel: 'Pré-textual',
  frontMatterTitle: 'Nota Editorial & Cronologia',
  frontMatterSubheading: 'Programa Editorial & Verificação Multiformato',
  frontMatterIntro:
    'é um manuscrito literário de teste de estresse em português brasileiro concebido para auditar conversores de RTF, DOCX, ODT, HTML, Markdown, texto simples e EPUB 3.0 sob pressão editorial realista, cobrindo acentuação completa (ç, ã, õ, ê, á, à), tabelas aninhadas, listas em quatro níveis, fotografias arquivísticas em alta resolução e notas de rodapé bidirecionais.',
  frontMatterRosterCaption: 'Tabela 0.1 — Agentes Principais, Hábitos Rastreados & Estações Iniciais',
  rosterHeaders: ['Agente', 'Papel Editorial', 'Hábito / Sinal Rastreado', 'Estação Inicial'],
  chapterWord: 'Capítulo',
  appendixALabel: 'Apêndice A',
  appendixATitle: 'Cronologia Mestra & Matriz de Tabelas Aninhadas',
  appendixASubheading: 'A.1 Matriz de Estresse para Tabelas Aninhadas e Mesclagem de Células',
  appendixAIntro:
    'Este apêndice reúne chaves criptográficas, postos ferroviários de fronteira e subtabelas aninhadas para verificar se os conversores preservam mesclagens horizontais, verticais e cabeçalhos repetidos no EPUB.',
  appendixATableCaption: 'Tabela A.1 — Matriz Cronológica e Criptográfica das Doze Estações',
  appendixATableHeaders: ['Estação', 'Marca Temporal (CET)', 'Documento Principal & Subtabela', 'Soma de Verificação'],
  appendixBLabel: 'Apêndice B',
  appendixBTitle: 'Tipografia, Pares Substitutos Unicode & Paridade de Formatos',
  appendixBSubheading: 'B.1 Bancada de Empilhamento de Estilos e Acentuação Portuguesa',
  figurePrefix: 'Figura',
  tablePrefix: 'Tabela',
  footnotesHeading: 'Notas do Capítulo',
  contentsHeading: 'Sumário',
  reportClassEven: 'TELETIPO ARQUIVÍSTICO · RESTRITO',
  reportClassOdd: 'INTERCEPTAÇÃO DE MENSAGEIRO · VERIFICADA',
  reportLabels: { from: 'DE:      ', to: 'PARA:    ', subj: 'ASSUNTO: ', body: 'TEXTO:   ', redaction: 'TARJA:   ' },
  reportBodyTemplate: (t) =>
    `TRÂNSITO CONFIRMADO (${t}). TRÊS PROVAS EM COBRE CONFERIDAS COM A FOLHA ORIGINAL DA FUNDIÇÃO. DUAS ANOMALIAS IDENTIFICADAS NA COLUNA DE SONDAGEM IV. MANTER ENVELOPE LACRADO ATÉ A CONFERÊNCIA FINAL.`,
  reportRedactionText: '[CODINOME DO MENSAGEIRO SUPRIMIDO PELO PROTOCOLO 7B]',
  letterSalutation: (n) => `Prezada ${n},`,
  letterPara1Parts: [
    'Escrevo à mão antes que o mensageiro noturno feche a mala de lona, pois o telégrafo local guarda cópia em carbono de cada despacho comercial com mais de quarenta palavras. A inspeção de ',
    ' confirmou nossa pior suspeita: alguém com acesso às matrizes originais alterou o índice do meridiano antes que a tiragem costeira chegasse à encadernação.',
  ],
  letterPara2Parts: [
    'Mantenha a segunda chave de latão costurada no forro do casaco e não confie em nenhum horário que omita a parada alfandegária na fronteira. Encontrarei você na próxima estação registrada em ',
    ' assim que concluir a conferência da última folha de prova.',
  ],
  letterSignoff: 'Com a máxima cautela,',
  listTitlePrefix: 'Hierarquia de Verificação Operacional',
  listLabels: {
    audit: 'Auditoria arquivística primária',
    auditRest: (a) => `Inspecionar a integridade física de ${a} sob iluminação rasante.`,
    paper: 'Exame de papel e marca-d’água',
    paperRest: 'Confirmar papel de algodão 115 g/m² com linhas de corrente a cada 26,5 mm.',
    micro: 'Inspeção microtipográfica',
    microRest: 'Verificar ligaduras, acentuação (ç, ã, õ, ê, à) e alinhamento das capitulares.',
    leaf: 'Nível quatro — Verificação terminal',
    leafRest: 'Registrar desvios com precisão de ±0,05 pt e descartar reproduções fotográficas.',
    cross: 'Nível quatro — Conferência frente e verso',
    crossRest: 'Confirmar o registro entre páginas opostas e a posição externa dos fólios.',
    chrono: 'Auditoria da âncora cronológica',
    chronoRest: (t) => `Validar o trajeto (${t}) frente ao relógio único da trilogia.`,
    custody: 'Protocolo de transferência de custódia',
    custodyRest: (l) => `Registrar codinomes ativos, estado físico e peso do pacote lacrado antes de deixar ${l}.`,
    dual: 'Dupla assinatura indelével',
    dualRest: (p, q) => `Tanto ${p} quanto ${q} rubricam ambas as vias com tinta ferrogálica permanente.`,
  },
  tableLabels: {
    caption: (n, l, s) => `Tabela ${n}.1 — Conferência de Cronologia, Trânsito e Azimutes em ${l} (${s})`,
    headers: ['Código', 'Evento & Localização', 'Evidência & Subtabela', 'Tempo / Desvio'],
    nestedCaption: 'Subtabela: Microdesvios de Azimute',
    nestedHeaders: ['Eixo', 'Delta (segundos de arco)'],
    primary: 'Inspeção primária — ',
    examined: (a) => `Examinado ${a} e confirmada a integridade do selo testemunha.`,
    witness: 'Testemunha secundária — ',
    confirmedPrefix: 'Confirmados ',
    chainLines: 'os espaçamentos de 26,5 mm',
    confirmedSuffix: ' e a densidade de tinta frente à folha IV da fundição.',
    merged: 'Resumo consolidado do corredor: ',
    onClock: 'NO RELÓGIO',
  },
  quoteText:
    '“Em uma oficina gráfica bem conduzida nada desaparece por completo. Mesmo quando os tipos de chumbo voltam ao cadinho, seu rastro permanece legível no livro de consumo de tinta e no peso das resmas de algodão umedecido.”',
  quoteAttrPrefix: '— Nota marginal atribuída ao Dr. Tomas Berek, folha de inventário',
  footnoteLabels: {
    anchor: (r, d, l, t) => `Âncora cronológica do Capítulo ${r}: ${d} · ${l}. Trânsito verificado: ${t}.`,
    ref: (s, b) => `Referência arquivística (${s}/${String(b + 1).padStart(2, '0')}): validada no relógio único com margem de ±2 min.`,
    typo: 'Nota tipográfica: corpo 11 pt, entrelinha 1,42× e controle rigoroso de linhas órfãs e viúvas.',
    custody: (a) => `Cadeia de custódia: ${a} — mantido sem alterações desde a entrega anterior.`,
    carto: 'Precisão cartográfica: resíduo de triangulação σ = 0,018″ em três marcos fixos (ver Apêndice A).',
    teletype: (s) => `Origem do teletipo (${s}): fita perfurada Baudot de cinco canais em fonte monoespaçada.`,
    table: (n) => `Nota da Tabela ${n}.1: nota de rodapé ancorada em célula mesclada para teste de conversão EPUB.`,
    list: 'Nota de marcadores: quatro glifos Unicode distintos (◆, ◇, ❧, ▸) em quatro níveis.',
    scene: (s, sc, f) => `Verificação editorial (${s} · Cena ${sc}): conferida com o fólio ${f}.`,
    appA: 'Nota do Apêndice A dentro de tabela aninhada: verifique o link bidirecional de retorno no leitor EPUB.',
  },
  sceneSubheadings: [
    'Proveniência arquivística e exame forense do papel',
    'Tabela ferroviária e conferência de fronteiras',
    'Auditoria das provas da fundição de tipos',
    'Frequências de cifra e retransmissões telegráficas',
    'Transferência de custódia e vigilância do corredor',
    'Anotações marginais e continuidade comportamental',
    'Comparação de provas tipográficas na oficina',
    'Correspondência noturna e diário da estação',
    'Triangulação cartográfica de azimutes',
    'Exame de costura e marcas-d’água',
    'Divergência de peso na mala diplomática',
    'Inventário final antes da partida',
  ],
  chapters: [
    { title: 'O inventário de chapas de cobre na Ringstraße', dateline: 'Quarta-feira, 14 de novembro de 1962 · 07:15 CET', location: 'Viena, Primeiro Distrito', artifact: 'chapa batimétrica em cobre gravado do Alto Adriático de 1938', transitDetail: 'Expresso 412 saindo da Estação Sul às 11:05 (4 h 35 min até Graz)', leadIn: 'Antes que o primeiro bonde', openingRest: 'da manhã tilintasse sobre os trilhos cobertos de geada na Ringstraße, Henrik Lindholm abriu o mapoteca de cedro e confirmou que o lacre de latão da gaveta catorze fora girado um quarto de milímetro.' },
    { title: 'Os manifestos de carga no ramal de Graz', dateline: 'Quarta-feira, 14 de novembro de 1962 · 15:40 CET', location: 'Graz, Depósito do Vale do Mur', artifact: 'conhecimento de carga selado em cera com duas taras conflitantes', transitDetail: 'Trem de carga noturno 88 via fronteira de Spielfeld (alfândega 52 min)', leadIn: 'A chuva caía sobre o telhado', openingRest: 'metálico da plataforma dois em cortinas verticais enquanto o inspetor Emil Varga colocava a cópia em carbono ao lado de um paquímetro de latão e apontava em silêncio a coluna de quilos rasurada.' },
    { title: 'Sondagens ao largo do Molo Audace', dateline: 'Quinta-feira, 15 de novembro de 1962 · 06:15 CET', location: 'Trieste, Setor do Porto Livre', artifact: 'almanaque de marés escavado e encadernado em pano ardósia', transitDetail: 'Vapor costeiro San Marco no cais 4 às 06:00; alfândega 25 min', leadIn: 'A névoa salgada deslizava', openingRest: 'entre os cabeços de pedra do Molo Audace enquanto Marta Kováč contava quatro apitos longos da lancha aduaneira confirmando exatamente dezoito minutos de atraso.' },
    { title: 'A cópia fotográfica substituída em Veneza', dateline: 'Quinta-feira, 15 de novembro de 1962 · 19:30 CET', location: 'Veneza, Encadernação Dorsoduro', artifact: 'prova de contato em brometo aparada três pontos mais estreita', transitDetail: 'Expresso Rapido 19 Trieste–Veneza Santa Lucia (2 h 08 min)', leadIn: 'Sob a lâmpada âmbar da', openingRest: 'oficina em Dorsoduro, o Dr. Tomas Berek inclinou ambas as folhas em quinze graus até que as linhas do papel de algodão revelassem qual fora impressa em cobre e qual fora fotografada.' },
    { title: 'O vagão-leito noturno pelo túnel de Gotthard', dateline: 'Sexta-feira, 16 de novembro de 1962 · 02:10 CET', location: 'Corredor ferroviário Chiasso–Airolo', artifact: 'recibo do vagão-restaurante perfurado com quatro dígitos de zona', transitDetail: 'Expresso Noturno Gotthard (Milão–Zurique), travessia do túnel 14 min', leadIn: 'Durante a parada aduaneira', openingRest: 'suíça em Chiasso, Henrik Lindholm manteve a palma esquerda espalmada sobre o fecho de latão da pasta — hábito discreto pelo qual seus colegas sabiam que contava passos no corredor escuro.' },
    { title: 'O livro de cofres da Bahnhofstraße', dateline: 'Sexta-feira, 16 de novembro de 1962 · 09:05 CET', location: 'Zurique, Anexo de Cofres III', artifact: 'registro de dupla custódia de outubro e novembro de 1962', transitDetail: 'Chegada a Zurique 08:20 CET; caminhada de 18 minutos', leadIn: 'O terceiro anexo de cofres', openingRest: 'cheirava a aparas secas de cedro e óleo mineral quando Nadine Orell abriu o fólio noventa e quatro e percorreu uma assinatura lançada trinta e seis horas antes da chegada do titular.' },
    { title: 'Frequências telegráficas sobre Berna', dateline: 'Sábado, 17 de novembro de 1962 · 14:20 CET', location: 'Berna, Central Telegráfica Federal', artifact: 'fita perfurada Baudot de cinco canais emendada no quadro 118', transitDetail: 'Expresso Zurique–Berna (1 h 28 min); bonde 9 até Helvetiaplatz', leadIn: 'Dentro da cabine acústica', openingRest: 'da central federal, Marta Kováč deslizou a fita de papel marfim pelo leitor manual e marcou o segundo exato em que a portadora caiu seis quilociclos.' },
    { title: 'Liga tipográfica na fundição da Basileia', dateline: 'Domingo, 18 de novembro de 1962 · 10:45 CET', location: 'Basileia, Bairro gráfico de Kleinbasel', artifact: 'prova tipográfica tirada de matrizes Garamond 11 pt heterogêneas', transitDetail: 'Expresso SBB Berna–Basileia (1 h 12 min); balsa do Reno 6 min', leadIn: 'Lingotes de chumbo e antimônio', openingRest: 'esfriavam na bancada de fundição enquanto o Dr. Tomas Berek ampliava com a lupa um “g” itálico da tabela de profundidades falsificada, fundido em Leipzig e não na Basileia.' },
    { title: 'A mala diplomática em Genebra', dateline: 'Segunda-feira, 19 de novembro de 1962 · 08:30 CET', location: 'Genebra, Cais do Mont-Blanc', artifact: 'saco postal de lona cujo selo de chumbo trazia marca invertida', transitDetail: 'Trem direto Basileia–Genebra via Biel (2 h 54 min)', leadIn: 'A bruma subia do lago', openingRest: 'de Genebra em faixas lentas enquanto Nadine Orell comparava o lacre de chumbo da mala vinda de Viena com o cunho arquivado no ministério onze meses antes.' },
    { title: 'Curvas alpinas acima de Innsbruck', dateline: 'Segunda-feira, 19 de novembro de 1962 · 21:15 CET', location: 'Innsbruck, Estrada do Passo Brenner', artifact: 'carta topográfica entelada marcada na cota de 1.400 metros', transitDetail: 'Expresso Arlberg Zurique–Innsbruck (3 h 55 min)', leadIn: 'A neve acumulava-se nos', openingRest: 'isoladores telefônicos no alto do Brenner enquanto Henrik Lindholm conferia o hodômetro com seu guia de bolso, calculando que o carro postal de Bolzano não chegaria antes das dez da noite.' },
    { title: 'Auditoria no cais fluvial de Praga', dateline: 'Terça-feira, 20 de novembro de 1962 · 13:50 CET', location: 'Praga, Anexo Arquivístico do Moldava', artifact: 'a terceira coluna ausente do registro de triangulação do Danúbio', transitDetail: 'Ferrovia Salzburgo–Linz–Praga (6 h 40 min com passaportes)', leadIn: 'Barcaças empurravam placas', openingRest: 'de gelo cinzento sob os pilares de pedra do Moldava quando Marta Kováč sobrepôs o papel vegetal ao livro municipal de cheias e três marcos desaparecidos alinharam-se em reta.' },
    { title: 'Conferência final na linha de setor em Berlim', dateline: 'Quarta-feira, 21 de novembro de 1962 · 22:50 CET', location: 'Berlim, Posto de Controle Charlie', artifact: 'o volume mestre reunindo chapa de cobre, prova e livro de cifras', transitDetail: 'Correio noturno Praga–Dresden–Berlim (7 h 15 min)', leadIn: 'As lâmpadas de arco desenhavam', openingRest: 'linhas geométricas nítidas sobre os paralelepípedos úmidos quando Henrik Lindholm fechou o livro-razão encadernado em pano, certo de que cada azimute obedecia agora a um só relógio.' },
  ],
  proseTemplates: {
    beat1a: (p, q, loc, _tr, art) => [
      `${p} estendeu o papel vegetal de levantamento sobre a mesa de carvalho em ${loc} e prendeu os quatro cantos com pesos cilíndricos de latão. Cada anotação a lápis na margem correspondia a uma chegada confirmada em `,
      ` sem deixar uma única hora sem explicação entre as fronteiras.`,
      ` Do outro lado da mesa, ${q} comparou a escala gravada do meridiano com ${art}, demonstrando que um desvio deliberado de quatro segundos de arco desloca os fundeadouros em mais de noventa metros.`,
    ],
    beat1b: (p, q, _st) => [
      `${q} tocou de leve o número da página com a régua de osso: “Quem substitui um mapa inteiro desperta suspeita na hora; mais astuto é preservar a tipografia e adulterar apenas uma coluna de sondagem.” ${p} anotou a divergência sob o código `,
      `, riscou a hipótese anterior de `,
      `ruído não verificado no corredor`,
      ` e confirmou a leitura barométrica da estação `,
    ],
    beat2a: (p, _loc) => [
      `Nenhum lançamento do livro baseava-se em boatos; toda conclusão exigia vestígio material na página. Na gaveta inferior do escritório de `,
      ` havia três recibos carimbados e uma folha de tiragem que revelaram a ${p} duas provas não registradas antes de `,
    ],
    beat2b: (q, _loc) => [
      `Após a auditoria da encadernação, ${q} revisou a matriz das estações que receberam a tabela de frequências revisada. Apenas dois funcionários em `,
      ` possuíam a chave da gaveta de cifras, comprovando alteração interna no escritório regional.`,
    ],
    beat3a: (p, loc, art) =>
      `Além das janelas do arquivo em ${loc}, o crepúsculo descia sobre as cornijas de pedra. ${p} guardou a lupa dobrável de latão, dois bastões de lacre e ${art} na pasta encerada após conferir item por item.`,
    beat3b: (p, q) => [
      `Antes de partir, ${p} redigiu um cartão de confirmação em letra de fôrma e o deslizou na dobra do guia ferroviário para que ${q}, ao chegar antes do amanhecer, soubesse que o transmissor reserva permanecia em `,
      ` com teto de atenuação de `,
      ` e dupla assinatura obrigatória em cada passagem de fronteira.`,
    ],
    beat4a: (q) => [
      `Na segunda leitura da correspondência, ${q} identificou um hábito preciso do copista: sempre que uma remessa cruzava fronteira alpina, ele trocava algarismos romanos por arábicos sublinhados (`,
      `) e traçava uma linha pontilhada sob o carimbo aduaneiro — a mesma assinatura comportamental vista em Trieste.`,
    ],
    beat4b: (p, q) =>
      `${p} deslizou a lupa para ${q}: “Repare no espaçamento ao redor do travessão; nas tiragens legítimas de Viena o espaço é uniforme, enquanto as folhas falsificadas exibem folgas irregulares.”`,
    exp1: (p, loc, roman, s, idx, _art, _tr) => [
      `Na rodada de auditoria ${roman}.${s + 1}.${idx + 1}, ${p} ajustou o paquímetro em exatos catorze milímetros e percorreu as linhas costeiras arquivadas em ${loc}. Ao lado da lente repousava `,
      ` com vestígios de grafite na borda; cruzar a requisição de tinta com o registro alfandegário de `,
      ` deixava uma janela de apenas noventa minutos para umedecer, imprimir e secar a folha falsificada.`,
    ],
    exp2: (q, s, _st) => [
      `${q} inclinou-se sob a luminária verde para revisar a coluna ${s + 2} do livro da estação. A folha mantinha as proporções de `,
      `tipos clássicos de 11 pontos`,
      ` e margens equilibradas, mas um caractere itálico inclinava dois graus além do padrão; ${q} anotou o código de verificação `,
      ` no caderno da fundição.`,
    ],
    exp3: (p, loc) => [
      `Fora das arcadas de pedra de ${loc}, o movimento noturno silenciou. Na sala de leitura vigorava uma regra severa: nada se afirma sem documento. Somente com a chegada da terceira via em carbono ${p} comprovou que uma vírgula raspada transformara `,
      ` em `,
      ` para ocultar o peso de duas chapas de cobre em meio a almanaques comuns.`,
    ],
    exp4: (q, loc) =>
      `O inverno centro-europeu complicava os horários sem jamais autorizar falhas no relógio único. Todo mensageiro que saía de ${loc} no primeiro trem enfrentava controle de passaportes, troca de locomotiva e quarenta minutos de alfândega. ${q} traçou cada etapa em papel milimetrado com precisão de quinze minutos.`,
    exp5: (p, folio) => [
      `Na margem do fólio ${folio}, ${p} encontrou uma marca geométrica diminuta — uma rosa dos ventos de oito pontas em tinta índigo. Mediu o diâmetro (`,
      `) e registrou o pequeno entalhe no raio nordeste no `,
      `Registro de Indícios Contínuos.`,
    ],
    exp6: (q, _st) => [
      `Aos vinte minutos de cada hora o teletipo vibrava no nicho, empurrando a fita estreita de papel. ${q} destacou a fita com precisão e decifrou os grupos de cinco dígitos usando a tabela da estação `,
      `. A mensagem confirmava que a repartição rival esvaziara o ponto de entrega seis horas antes do fechamento do calendário de inverno.`,
    ],
  },
  plateCaptions: {
    'plate-01': { title: 'Figura I — Arquivo Cartográfico da Ringstraße, Viena', caption: 'Fotografia arquivística em alta resolução das gavetas de cedro, compasso de latão e chapa de cobre de 1938.' },
    'plate-02': { title: 'Figura II — Névoa matinal no Molo Audace, Trieste', caption: 'Fotografia monocromática de alto contraste dos cabeços portuários e do vapor costeiro sob neblina.' },
    'plate-03': { title: 'Figura III — Matrizes de chumbo da fundição da Basileia', caption: 'Fotografia documental 4:3 de tipos móveis, micrômetro de latão e matriz de cobre gravada.' },
    'plate-04': { title: 'Figura IV — Expresso Noturno Gotthard na névoa alpina', caption: 'Fotografia ferroviária noturna sob a cobertura metálica para verificar gradação de sombras profundas.' },
    'plate-05': { title: 'Figura V — Livro encadernado, lupa de latão e lacre de cera', caption: 'Natureza-morta arquivística quadrada 1:1 do volume ardósia, lupa dobrável e selo carmim.' },
  },
});

let cachedPacks: Record<ManuscriptLanguage, LanguageStrings> | null = null;

function getPackMap(): Record<ManuscriptLanguage, LanguageStrings> {
  if (!cachedPacks) {
    const extra = getIndicAndCjkPacks(buildCompactPack);
    const indianPacks = getIndianLanguagePacks(buildCompactPack);
    const europeanPacks = getEuropeanLanguagePacks(buildCompactPack);
    cachedPacks = {
      en: ENGLISH_PACK,
      de: GERMAN_PACK,
      zh: extra.zh,
      'zh-tw': extra.zhTw,
      hi: extra.hi,
      mr: extra.mr,
      fr: FRENCH_PACK,
      es: SPANISH_PACK,
      ja: JAPANESE_PACK,
      ar: ARABIC_PACK,
      ru: RUSSIAN_PACK,
      ko: extra.ko,
      he: HEBREW_PACK,
      fa: PERSIAN_PACK,
      th: extra.th,
      vi: VIETNAMESE_PACK,
      bn: extra.bn,
      el: GREEK_PACK,
      pt: PORTUGUESE_PACK,
      ...indianPacks,
      ...europeanPacks,
    };
  }
  return cachedPacks;
}

export function getLanguagePack(language: ManuscriptLanguage): LanguageStrings {
  return getPackMap()[language];
}

export function getLanguageOption(language: ManuscriptLanguage): LanguageOption {
  return LANGUAGE_OPTIONS.find((l) => l.code === language) || LANGUAGE_OPTIONS[0];
}

export function getBcp47Tag(language: ManuscriptLanguage): string {
  return getLanguageOption(language).bcp47;
}

export function isRtlLanguage(language: ManuscriptLanguage): boolean {
  return getLanguageOption(language).direction === 'rtl';
}
