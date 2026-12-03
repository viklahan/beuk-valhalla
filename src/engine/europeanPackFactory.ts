import type {
  CompactLocaleInput,
  LanguageOption,
  LanguageStrings,
  LocalizedChapterOverride,
} from './languagePacks';
import type { ManuscriptLanguage } from '../types/manuscript';

export type NewEuropeanLanguage =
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

export const NEW_EUROPEAN_LANGUAGE_CODES: readonly NewEuropeanLanguage[] = [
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

export const ALL_EUROPEAN_LANGUAGES: readonly ManuscriptLanguage[] = [
  'en',
  'de',
  'fr',
  'es',
  'pt',
  'el',
  'ru',
  ...NEW_EUROPEAN_LANGUAGE_CODES,
] as const;

export const EUROPEAN_RTF_LCID_MAP: Record<NewEuropeanLanguage, number> = {
  it: 1040,
  nl: 1043,
  pl: 1045,
  sv: 1053,
  da: 1030,
  no: 1044,
  fi: 1035,
  cs: 1029,
  hu: 1038,
  ro: 1048,
  uk: 1058,
  bg: 1026,
  hr: 1050,
  sk: 1051,
  sl: 1060,
  lt: 1063,
  lv: 1062,
  et: 1061,
  ca: 1027,
  ga: 2108,
};

export const EUROPEAN_LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'it',
    bcp47: 'it-IT',
    direction: 'ltr',
    nativeLabel: 'Italiano (Capitolo)',
    englishLabel: 'Italian',
    scriptTag: 'Latin Accents · LTR',
    ttsStyleHint: 'Read in warm, expressive literary Italian with poised documentary pacing.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'nl',
    bcp47: 'nl-NL',
    direction: 'ltr',
    nativeLabel: 'Nederlands (Hoofdstuk)',
    englishLabel: 'Dutch',
    scriptTag: 'Latin IJ/Trema · LTR',
    ttsStyleHint: 'Read in crisp, measured literary Dutch with refined audiobook clarity.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'pl',
    bcp47: 'pl-PL',
    direction: 'ltr',
    nativeLabel: 'Polski (Rozdział)',
    englishLabel: 'Polish',
    scriptTag: 'Polish Diacritics · LTR',
    ttsStyleHint: 'Read in composed, articulate literary Polish with steady documentary cadence.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'sv',
    bcp47: 'sv-SE',
    direction: 'ltr',
    nativeLabel: 'Svenska (Kapitel)',
    englishLabel: 'Swedish',
    scriptTag: 'Nordic å/ä/ö · LTR',
    ttsStyleHint: 'Read in poised, clear literary Swedish with calm Nordic narration.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'da',
    bcp47: 'da-DK',
    direction: 'ltr',
    nativeLabel: 'Dansk (Kapitel)',
    englishLabel: 'Danish',
    scriptTag: 'Nordic æ/ø/å · LTR',
    ttsStyleHint: 'Read in measured, articulate literary Danish with refined pacing.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'no',
    bcp47: 'nb-NO',
    direction: 'ltr',
    nativeLabel: 'Norsk (Kapittel)',
    englishLabel: 'Norwegian (Bokmål)',
    scriptTag: 'Nordic æ/ø/å · LTR',
    ttsStyleHint: 'Read in poised, natural literary Norwegian Bokmål with clear cadence.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'fi',
    bcp47: 'fi-FI',
    direction: 'ltr',
    nativeLabel: 'Suomi (Luku)',
    englishLabel: 'Finnish',
    scriptTag: 'Uralic ä/ö · LTR',
    ttsStyleHint: 'Read in steady, crisp literary Finnish with measured documentary pacing.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'cs',
    bcp47: 'cs-CZ',
    direction: 'ltr',
    nativeLabel: 'Čeština (Kapitola)',
    englishLabel: 'Czech',
    scriptTag: 'Háček & Čárka · LTR',
    ttsStyleHint: 'Read in articulate, measured literary Czech with crisp Central European clarity.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'hu',
    bcp47: 'hu-HU',
    direction: 'ltr',
    nativeLabel: 'Magyar (Fejezet)',
    englishLabel: 'Hungarian',
    scriptTag: 'Double Acute ő/ű · LTR',
    ttsStyleHint: 'Read in refined, poised literary Hungarian with deliberate documentary cadence.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'ro',
    bcp47: 'ro-RO',
    direction: 'ltr',
    nativeLabel: 'Română (Capitol)',
    englishLabel: 'Romanian',
    scriptTag: 'Comma-Below ș/ț · LTR',
    ttsStyleHint: 'Read in clear, expressive literary Romanian with steady audiobook pacing.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'uk',
    bcp47: 'uk-UA',
    direction: 'ltr',
    nativeLabel: 'Українська (Розділ)',
    englishLabel: 'Ukrainian',
    scriptTag: 'Cyrillic ї/є/ґ · LTR',
    ttsStyleHint: 'Read in resonant, dignified literary Ukrainian with clear documentary cadence.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'bg',
    bcp47: 'bg-BG',
    direction: 'ltr',
    nativeLabel: 'Български (Глава)',
    englishLabel: 'Bulgarian',
    scriptTag: 'Bulgarian Cyrillic · LTR',
    ttsStyleHint: 'Read in composed, articulate literary Bulgarian with measured pacing.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'hr',
    bcp47: 'hr-HR',
    direction: 'ltr',
    nativeLabel: 'Hrvatski (Poglavlje)',
    englishLabel: 'Croatian',
    scriptTag: 'Latin č/ć/đ/š/ž · LTR',
    ttsStyleHint: 'Read in clear, poised literary Croatian with measured documentary pacing.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'sk',
    bcp47: 'sk-SK',
    direction: 'ltr',
    nativeLabel: 'Slovenčina (Kapitola)',
    englishLabel: 'Slovak',
    scriptTag: 'Slovak Diacritics · LTR',
    ttsStyleHint: 'Read in warm, articulate literary Slovak with balanced audiobook cadence.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'sl',
    bcp47: 'sl-SI',
    direction: 'ltr',
    nativeLabel: 'Slovenščina (Poglavje)',
    englishLabel: 'Slovenian',
    scriptTag: 'Alpine Latin č/š/ž · LTR',
    ttsStyleHint: 'Read in clear, poised literary Slovenian with calm documentary cadence.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'lt',
    bcp47: 'lt-LT',
    direction: 'ltr',
    nativeLabel: 'Lietuvių (Skyrius)',
    englishLabel: 'Lithuanian',
    scriptTag: 'Baltic Ogonek · LTR',
    ttsStyleHint: 'Read in crisp, measured literary Lithuanian with clear documentary pacing.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'lv',
    bcp47: 'lv-LV',
    direction: 'ltr',
    nativeLabel: 'Latviešu (Nodaļa)',
    englishLabel: 'Latvian',
    scriptTag: 'Baltic Macrons · LTR',
    ttsStyleHint: 'Read in poised, articulate literary Latvian with steady audiobook pacing.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'et',
    bcp47: 'et-EE',
    direction: 'ltr',
    nativeLabel: 'Eesti (Peatükk)',
    englishLabel: 'Estonian',
    scriptTag: 'Baltic õ/ä/ö/ü · LTR',
    ttsStyleHint: 'Read in calm, crisp literary Estonian with measured documentary cadence.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'ca',
    bcp47: 'ca-ES',
    direction: 'ltr',
    nativeLabel: 'Català (Capítol)',
    englishLabel: 'Catalan',
    scriptTag: 'Geminated l·l · LTR',
    ttsStyleHint: 'Read in refined, clear literary Catalan with warm Mediterranean cadence.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
  {
    code: 'ga',
    bcp47: 'ga-IE',
    direction: 'ltr',
    nativeLabel: 'Gaeilge (Caibidil)',
    englishLabel: 'Irish',
    scriptTag: 'Celtic Síneadh Fada · LTR',
    ttsStyleHint: 'Read in melodic, clear literary Irish with measured storytelling cadence.',
    disableDropCapFloat: false,
    wordBreakMode: 'space',
  },
];

export interface EuropeanSeriesEntry {
  seriesTitle: string;
  vol1Title: string;
  vol1Subtitle: string;
  vol1Tag: string;
  vol2Title: string;
  vol2Subtitle: string;
  vol2Tag: string;
  vol3Title: string;
  vol3Subtitle: string;
  vol3Tag: string;
}

export interface EuropeanScholarlyLabels {
  equationWord: string;
  equationAbbr: string;
  listOfFiguresHeading: string;
  listOfFiguresIntro: string;
  listOfFiguresHeaders: [string, string, string, string];
  bibliographyLabel: string;
  bibliographyTitle: string;
  bibliographySubheading: string;
  bibliographyIntro: string;
  indexLabel: string;
  indexTitle: string;
  indexSubheading: string;
  indexIntro: string;
  seeWord: string;
  seeAlsoWord: string;
  crossRefLead: () => string;
}

export interface EuropeanPackBlueprint {
  code: NewEuropeanLanguage;
  bcp47: string;
  title: string;
  subtitle: string;
  series: string;
  imprint: string;
  edition: string;
  chapterWord: string;
  frontMatterLabel: string;
  frontMatterTitle: string;
  frontMatterSubheading: string;
  frontMatterIntro: string;
  rosterCaption: string;
  rosterHeaders: [string, string, string, string];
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
  reportBodyNote: string;
  reportRedactionText: string;
  salutationPrefix: string;
  letterOpen: string;
  letterMid: string;
  letterClose1: string;
  letterClose2: string;
  letterSignoff: string;
  listTitlePrefix: string;
  listAudit: string;
  listAuditTail: string;
  listPaper: string;
  listPaperRest: string;
  listMicro: string;
  listMicroRest: string;
  listLeaf: string;
  listLeafRest: string;
  listCross: string;
  listCrossRest: string;
  listChrono: string;
  listChronoHead: string;
  listCustody: string;
  listCustodyTail: string;
  listDual: string;
  listDualTail: string;
  tableTitleTail: string;
  tableHeaders: [string, string, string, string];
  nestedCaption: string;
  nestedHeaders: [string, string];
  tablePrimary: string;
  tableExaminedTail: string;
  tableWitness: string;
  tableConfirmed: string;
  tableChainLines: string;
  tableEngraving: string;
  tableMerged: string;
  tableOnClock: string;
  quoteText: string;
  quoteAttrPrefix: string;
  fnAnchorWord: string;
  fnRefWord: string;
  fnTypo: string;
  fnCustodyWord: string;
  fnCarto: string;
  fnTeletypeWord: string;
  fnTableNote: string;
  fnListNote: string;
  fnSceneWord: string;
  fnAppA: string;
  months: [string, string];
  transitUnit: string;
  plateWords: [string, string, string, string, string];
  plateCaptions: [string, string, string, string, string];
  sceneSubheadings: [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string
  ];
  chapterTitles: readonly string[];
  locations: readonly string[];
  artifacts: readonly string[];
  leadIns: readonly string[];
  openingTail: string;
  prose: {
    verifiedAt: string;
    transitPrefix: string;
    plateChecked: string;
    sealNote: string;
    ledgerLine: string;
    witnessLine: string;
    microLine: string;
    waterLine: string;
    cipherLine: string;
    clockLine: string;
    folioWord: string;
    stationWord: string;
    marginNote: string;
    alloyNote: string;
  };
  seriesInfo: EuropeanSeriesEntry;
  scholarly: Omit<EuropeanScholarlyLabels, 'crossRefLead'> & { crossRefLeadText: string };
}

const VOL1_CHAPTER_SCHEDULE: readonly {
  day: number;
  monthIdx: 0 | 1;
  time: string;
  hours: string;
}[] = [
  { day: 14, monthIdx: 0, time: '07:15', hours: '3h 40m' },
  { day: 12, monthIdx: 1, time: '15:40', hours: '4h 15m' },
  { day: 13, monthIdx: 1, time: '06:15', hours: '2h 15m' },
  { day: 14, monthIdx: 1, time: '19:30', hours: '2h 08m' },
  { day: 15, monthIdx: 1, time: '02:10', hours: '4h 20m' },
  { day: 15, monthIdx: 1, time: '09:05', hours: '1h 55m' },
  { day: 16, monthIdx: 1, time: '14:20', hours: '1h 28m' },
  { day: 17, monthIdx: 1, time: '10:45', hours: '1h 12m' },
  { day: 17, monthIdx: 1, time: '16:30', hours: '2h 54m' },
  { day: 18, monthIdx: 1, time: '21:15', hours: '3h 55m' },
  { day: 19, monthIdx: 1, time: '13:50', hours: '6h 40m' },
  { day: 19, monthIdx: 1, time: '22:00', hours: '7h 15m' },
];

export function buildEuropeanPack(
  buildCompactPack: (inp: CompactLocaleInput) => LanguageStrings,
  bp: EuropeanPackBlueprint
): LanguageStrings {
  const chapters: LocalizedChapterOverride[] = VOL1_CHAPTER_SCHEDULE.map((sched, idx) => {
    const title = bp.chapterTitles[idx] ?? bp.chapterTitles[0];
    const location = bp.locations[idx] ?? bp.locations[0];
    const artifact = bp.artifacts[idx] ?? bp.artifacts[0];
    const leadIn = bp.leadIns[idx] ?? bp.leadIns[0];
    const dateStr = `${sched.day} ${bp.months[sched.monthIdx]} 1962 · ${sched.time} CET`;
    return {
      title,
      dateline: dateStr,
      location,
      artifact,
      transitDetail: `${bp.transitUnit} · ${sched.hours}`,
      leadIn,
      openingRest: ` ${location} — ${artifact} ${bp.openingTail}.`,
    };
  });

  return buildCompactPack({
    code: bp.code,
    bcp47: bp.bcp47,
    direction: 'ltr',
    title: bp.title,
    subtitle: bp.subtitle,
    series: bp.series,
    imprint: bp.imprint,
    edition: bp.edition,
    frontMatterLabel: bp.frontMatterLabel,
    frontMatterTitle: bp.frontMatterTitle,
    frontMatterSubheading: bp.frontMatterSubheading,
    frontMatterIntro: bp.frontMatterIntro,
    frontMatterRosterCaption: bp.rosterCaption,
    rosterHeaders: bp.rosterHeaders,
    chapterWord: bp.chapterWord,
    appendixALabel: bp.appendixALabel,
    appendixATitle: bp.appendixATitle,
    appendixASubheading: bp.appendixASubheading,
    appendixAIntro: bp.appendixAIntro,
    appendixATableCaption: bp.appendixATableCaption,
    appendixATableHeaders: bp.appendixATableHeaders,
    appendixBLabel: bp.appendixBLabel,
    appendixBTitle: bp.appendixBTitle,
    appendixBSubheading: bp.appendixBSubheading,
    figurePrefix: bp.figurePrefix,
    tablePrefix: bp.tablePrefix,
    footnotesHeading: bp.footnotesHeading,
    contentsHeading: bp.contentsHeading,
    reportClassEven: bp.reportClassEven,
    reportClassOdd: bp.reportClassOdd,
    reportLabels: bp.reportLabels,
    reportBodyTemplate: (t) => `${bp.prose.transitPrefix} (${t}). ${bp.reportBodyNote}.`,
    reportRedactionText: bp.reportRedactionText,
    letterSalutation: (name) => `${bp.salutationPrefix} ${name},`,
    letterPara1Parts: [bp.letterOpen, bp.letterMid],
    letterPara2Parts: [bp.letterClose1, bp.letterClose2],
    letterSignoff: bp.letterSignoff,
    listTitlePrefix: bp.listTitlePrefix,
    listLabels: {
      audit: bp.listAudit,
      auditRest: (a) => `${a} — ${bp.listAuditTail}.`,
      paper: bp.listPaper,
      paperRest: bp.listPaperRest,
      micro: bp.listMicro,
      microRest: bp.listMicroRest,
      leaf: bp.listLeaf,
      leafRest: bp.listLeafRest,
      cross: bp.listCross,
      crossRest: bp.listCrossRest,
      chrono: bp.listChrono,
      chronoRest: (t) => `${bp.listChronoHead} (${t}).`,
      custody: bp.listCustody,
      custodyRest: (loc) => `${loc} — ${bp.listCustodyTail}.`,
      dual: bp.listDual,
      dualRest: (p, q) => `${p} & ${q} — ${bp.listDualTail}.`,
    },
    tableLabels: {
      caption: (num, loc, st) =>
        `${bp.tablePrefix} ${num}.1 — ${bp.tableTitleTail} (${loc} · ${st})`,
      headers: bp.tableHeaders,
      nestedCaption: bp.nestedCaption,
      nestedHeaders: bp.nestedHeaders,
      primary: bp.tablePrimary,
      examined: (a) => `${a} — ${bp.tableExaminedTail}.`,
      witness: bp.tableWitness,
      confirmedPrefix: bp.tableConfirmed,
      chainLines: bp.tableChainLines,
      confirmedSuffix: bp.tableEngraving,
      merged: bp.tableMerged,
      onClock: bp.tableOnClock,
    },
    quoteText: bp.quoteText,
    quoteAttrPrefix: bp.quoteAttrPrefix,
    footnoteLabels: {
      anchor: (r, d, l, t) => `${bp.chapterWord} ${r} ${bp.fnAnchorWord}: ${d} (${l}) · ${t}.`,
      ref: (st, b) => `${bp.prose.stationWord} ${st} ${bp.fnRefWord} ${b + 1}.`,
      typo: bp.fnTypo,
      custody: (a) => `${bp.fnCustodyWord}: ${a}.`,
      carto: bp.fnCarto,
      teletype: (st) => `${bp.fnTeletypeWord} ${st}.`,
      table: (num) => `${bp.tablePrefix} ${num}.1 — ${bp.fnTableNote}.`,
      list: bp.fnListNote,
      scene: (st, sc, f) =>
        `${bp.fnSceneWord} (${st} · ${sc} · ${bp.prose.folioWord} ${f}).`,
      appA: bp.fnAppA,
    },
    sceneSubheadings: [...bp.sceneSubheadings],
    chapters,
    proseTemplates: {
      beat1a: (p, q, loc, transit, art) => [
        `${p} (${loc}) — ${bp.prose.verifiedAt} ${q} · `,
        ` (${transit}). `,
        ` ${art} — ${bp.prose.plateChecked}.`,
      ],
      beat1b: (p, q, st) => [
        `${bp.prose.stationWord} ${st}: ${p} `,
        ` ${bp.prose.sealNote} `,
        ` ${q} — ${bp.prose.ledgerLine} `,
        `${bp.prose.clockLine}.`,
      ],
      beat2a: (p, loc) => [
        `${loc}: ${p} ${bp.prose.waterLine} `,
        `${bp.prose.microLine}.`,
      ],
      beat2b: (q, loc) => [
        `${q} (${loc}) — ${bp.prose.witnessLine} `,
        `${bp.prose.marginNote}.`,
      ],
      beat3a: (p, loc, art) =>
        `${p} (${loc}) — ${art}: ${bp.prose.cipherLine} ${bp.prose.alloyNote}.`,
      beat3b: (p, q) => [
        `${p} — ${bp.prose.ledgerLine} `,
        ` ${q} `,
        `${bp.prose.clockLine}.`,
      ],
      beat4a: (q) => [`${q} — ${bp.prose.microLine} `, `${bp.prose.waterLine}.`],
      beat4b: (p, q) => `${p} · ${q} — ${bp.prose.witnessLine} ${bp.prose.marginNote}.`,
      exp1: (p, loc, roman, sc, idx, art, transit) => [
        `${bp.chapterWord} ${roman} (${sc}.${idx + 1}) · ${loc}: ${p} — `,
        ` ${art} (${transit}). `,
        `${bp.prose.plateChecked}.`,
      ],
      exp2: (q, sc, st) => [
        `${bp.prose.stationWord} ${st} (${sc}): ${q} `,
        ` ${bp.prose.cipherLine} `,
        ` ${bp.prose.alloyNote} `,
        `${bp.prose.sealNote}.`,
      ],
      exp3: (p, loc) => [
        `${p} (${loc}) — ${bp.prose.waterLine} `,
        ` ${bp.prose.microLine} `,
        `${bp.prose.ledgerLine}.`,
      ],
      exp4: (q, loc) => `${q} (${loc}) — ${bp.prose.witnessLine} ${bp.prose.clockLine}.`,
      exp5: (p, folio) => [
        `${bp.prose.folioWord} ${folio}: ${p} — `,
        ` ${bp.prose.marginNote} `,
        `${bp.prose.plateChecked}.`,
      ],
      exp6: (q, st) => [
        `${bp.prose.stationWord} ${st}: ${q} — ${bp.prose.alloyNote} `,
        `${bp.prose.sealNote}.`,
      ],
    },
    plateCaptions: {
      'plate-01': { title: bp.plateWords[0], caption: bp.plateCaptions[0] },
      'plate-02': { title: bp.plateWords[1], caption: bp.plateCaptions[1] },
      'plate-03': { title: bp.plateWords[2], caption: bp.plateCaptions[2] },
      'plate-04': { title: bp.plateWords[3], caption: bp.plateCaptions[3] },
      'plate-05': { title: bp.plateWords[4], caption: bp.plateCaptions[4] },
    },
  });
}
