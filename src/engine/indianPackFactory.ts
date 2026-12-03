import type {
  CompactLocaleInput,
  LanguageStrings,
  LocalizedChapterOverride,
} from './languagePacks';
import type { ManuscriptLanguage, TextDirection } from '../types/manuscript';

export type NewIndianLanguage =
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
  | 'sat';

export const NEW_INDIAN_LANGUAGE_CODES: readonly NewIndianLanguage[] = [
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
] as const;

export const ALL_INDIAN_SCHEDULED_LANGUAGES: readonly ManuscriptLanguage[] = [
  'hi',
  'mr',
  'bn',
  ...NEW_INDIAN_LANGUAGE_CODES,
] as const;

export interface IndianPackBlueprint {
  code: NewIndianLanguage;
  bcp47: string;
  direction: TextDirection;
  digits: readonly string[]; // 10 script digits 0-9
  stop: string; // script sentence terminator e.g. '।', '.', '۔', '꯫', '᱾'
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
  months: [string, string]; // [Oct, Nov]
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
  // 12 chapter titles, locations, artifacts, lead-ins, and opening sentences
  chapterTitles: readonly string[];
  locations: readonly string[];
  artifacts: readonly string[];
  leadIns: readonly string[];
  openingTail: string;
  // Core narrative vocabulary phrases for prose templates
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
}

export function toScriptDigits(num: number | string, digits: readonly string[]): string {
  return String(num).replace(/[0-9]/g, (d) => digits[Number(d)] ?? d);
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

export function buildIndianPack(
  buildCompactPack: (inp: CompactLocaleInput) => LanguageStrings,
  bp: IndianPackBlueprint
): LanguageStrings {
  const n = (v: number | string) => toScriptDigits(v, bp.digits);
  const s = bp.stop;

  const chapters: LocalizedChapterOverride[] = VOL1_CHAPTER_SCHEDULE.map((sched, idx) => {
    const title = bp.chapterTitles[idx] ?? bp.chapterTitles[0];
    const location = bp.locations[idx] ?? bp.locations[0];
    const artifact = bp.artifacts[idx] ?? bp.artifacts[0];
    const leadIn = bp.leadIns[idx] ?? bp.leadIns[0];
    const dateStr = `${n(sched.day)} ${bp.months[sched.monthIdx]} ${n(1962)} · ${n(sched.time)} CET`;
    return {
      title,
      dateline: dateStr,
      location,
      artifact,
      transitDetail: `${bp.transitUnit} · ${n(sched.hours)}`,
      leadIn,
      openingRest: ` ${location} — ${artifact} ${bp.openingTail}${s}`,
    };
  });

  return buildCompactPack({
    code: bp.code,
    bcp47: bp.bcp47,
    direction: bp.direction,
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
    reportBodyTemplate: (t) => `${bp.prose.transitPrefix} (${t})${s} ${bp.reportBodyNote}${s}`,
    reportRedactionText: bp.reportRedactionText,
    letterSalutation: (name) => `${bp.salutationPrefix} ${name},`,
    letterPara1Parts: [bp.letterOpen, bp.letterMid],
    letterPara2Parts: [bp.letterClose1, bp.letterClose2],
    letterSignoff: bp.letterSignoff,
    listTitlePrefix: bp.listTitlePrefix,
    listLabels: {
      audit: bp.listAudit,
      auditRest: (a) => `${a} — ${bp.listAuditTail}${s}`,
      paper: bp.listPaper,
      paperRest: bp.listPaperRest,
      micro: bp.listMicro,
      microRest: bp.listMicroRest,
      leaf: bp.listLeaf,
      leafRest: bp.listLeafRest,
      cross: bp.listCross,
      crossRest: bp.listCrossRest,
      chrono: bp.listChrono,
      chronoRest: (t) => `${bp.listChronoHead} (${t})${s}`,
      custody: bp.listCustody,
      custodyRest: (loc) => `${loc} — ${bp.listCustodyTail}${s}`,
      dual: bp.listDual,
      dualRest: (p, q) => `${p} & ${q} — ${bp.listDualTail}${s}`,
    },
    tableLabels: {
      caption: (num, loc, st) =>
        `${bp.tablePrefix} ${n(num)}.${n(1)} — ${bp.tableTitleTail} (${loc} · ${st})`,
      headers: bp.tableHeaders,
      nestedCaption: bp.nestedCaption,
      nestedHeaders: bp.nestedHeaders,
      primary: bp.tablePrimary,
      examined: (a) => `${a} — ${bp.tableExaminedTail}${s}`,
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
      anchor: (r, d, l, t) => `${bp.chapterWord} ${r} ${bp.fnAnchorWord}: ${d} (${l}) · ${t}${s}`,
      ref: (st, b) => `${bp.prose.stationWord} ${st} ${bp.fnRefWord} ${n(b + 1)}${s}`,
      typo: bp.fnTypo,
      custody: (a) => `${bp.fnCustodyWord}: ${a}${s}`,
      carto: bp.fnCarto,
      teletype: (st) => `${bp.fnTeletypeWord} ${st}${s}`,
      table: (num) => `${bp.tablePrefix} ${n(num)}.${n(1)} — ${bp.fnTableNote}${s}`,
      list: bp.fnListNote,
      scene: (st, sc, f) =>
        `${bp.fnSceneWord} (${st} · ${n(sc)} · ${bp.prose.folioWord} ${n(f)})${s}`,
      appA: bp.fnAppA,
    },
    sceneSubheadings: [...bp.sceneSubheadings],
    chapters,
    proseTemplates: {
      beat1a: (p, q, loc, transit, art) => [
        `${p} (${loc}) — ${bp.prose.verifiedAt} ${q} · `,
        ` (${transit})${s} `,
        ` ${art} — ${bp.prose.plateChecked}${s}`,
      ],
      beat1b: (p, q, st) => [
        `${bp.prose.stationWord} ${st}: ${p} `,
        ` ${bp.prose.sealNote} `,
        ` ${q} — ${bp.prose.ledgerLine} `,
        `${bp.prose.clockLine}${s}`,
      ],
      beat2a: (p, loc) => [
        `${loc}: ${p} ${bp.prose.waterLine} `,
        `${bp.prose.microLine}${s}`,
      ],
      beat2b: (q, loc) => [
        `${q} (${loc}) — ${bp.prose.witnessLine} `,
        `${bp.prose.marginNote}${s}`,
      ],
      beat3a: (p, loc, art) =>
        `${p} (${loc}) — ${art}: ${bp.prose.cipherLine} ${bp.prose.alloyNote}${s}`,
      beat3b: (p, q) => [
        `${p} — ${bp.prose.ledgerLine} `,
        ` ${q} `,
        `${bp.prose.clockLine}${s}`,
      ],
      beat4a: (q) => [`${q} — ${bp.prose.microLine} `, `${bp.prose.waterLine}${s}`],
      beat4b: (p, q) => `${p} · ${q} — ${bp.prose.witnessLine} ${bp.prose.marginNote}${s}`,
      exp1: (p, loc, roman, sc, idx, art, transit) => [
        `${bp.chapterWord} ${roman} (${n(sc)}.${n(idx + 1)}) · ${loc}: ${p} — `,
        ` ${art} (${transit})${s} `,
        `${bp.prose.plateChecked}${s}`,
      ],
      exp2: (q, sc, st) => [
        `${bp.prose.stationWord} ${st} (${n(sc)}): ${q} `,
        ` ${bp.prose.cipherLine} `,
        ` ${bp.prose.alloyNote} `,
        `${bp.prose.sealNote}${s}`,
      ],
      exp3: (p, loc) => [
        `${p} (${loc}) — ${bp.prose.waterLine} `,
        ` ${bp.prose.microLine} `,
        `${bp.prose.ledgerLine}${s}`,
      ],
      exp4: (q, loc) => `${q} (${loc}) — ${bp.prose.witnessLine} ${bp.prose.clockLine}${s}`,
      exp5: (p, folio) => [
        `${bp.prose.folioWord} ${n(folio)}: ${p} — `,
        ` ${bp.prose.marginNote} `,
        `${bp.prose.plateChecked}${s}`,
      ],
      exp6: (q, st) => [
        `${bp.prose.stationWord} ${st}: ${q} — ${bp.prose.alloyNote} `,
        `${bp.prose.sealNote}${s}`,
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
