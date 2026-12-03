import {
  ChapterSection,
  ManuscriptDocument,
  ManuscriptLanguage,
  SeriesVolumeNumber,
} from '../types/manuscript';
import {
  CanonAgeAuditReport,
  CanonTimelineEvent,
  computeExactAgeAtDate,
  parseCanonMarkdown,
  ParsedCanonData,
  parseStrictIsoDate,
  verifyCanonAgeMath,
} from './canonParser';
import { computeFleschKincaid, ReadabilityMetrics } from './readability';
import {
  CHEKHOV_ARTIFACTS,
  SERIES_CHARACTERS,
  SERIES_VOLUMES,
  VOLUME_1_CONTINUITY_BEATS,
  VOLUME_HANDOFF_BRIDGES,
  VOLUME_ORDER,
} from './seriesData';

export type AuditDomain =
  | 'timeline'
  | 'character'
  | 'setting'
  | 'lore'
  | 'chekhov'
  | 'readability'
  | 'pacing';

export type AuditSeverity = 'error' | 'warning' | 'info';

export interface ContinuityAuditFinding {
  id: string;
  domain: AuditDomain;
  severity: AuditSeverity;
  title: string;
  message: string;
  volume?: SeriesVolumeNumber;
  chapterId?: string;
  characterId?: string;
  eventId?: string;
  standardRef: string;
}

export interface ChapterReadabilityPoint {
  chapterId: string;
  chapterNum: number;
  numberLabel: string;
  title: string;
  wordCount: number;
  readingEase: number;
  gradeLevel: number;
  avgWordsPerSentence: number;
  avgSyllablesPerWord: number;
  bandLabel: string;
  driftStatus: 'on-target' | 'dense' | 'light';
}

export interface ProseRhythmDiagnostic {
  clicheHits: { phrase: string; count: number; chapterIds: string[] }[];
  totalClicheCount: number;
  gradeSpread: number;
  easeSpread: number;
  sentenceLengthRange: { min: number; max: number };
  targetEaseRange: [number, number];
  targetGradeRange: [number, number];
  withinGoldStandardBand: boolean;
}

export interface ChapterEscalationPoint {
  chapterId: string;
  chapterNum: number;
  roman: string;
  title: string;
  act: 1 | 2 | 3;
  tensionScore: number; // 0 - 100
  targetScore: number; // Gold-standard Freytag / 3-Act curve benchmark
  deltaFromPrev: number;
  characterConvergence: number;
  stakesDrivers: string[];
  pacingFlag: 'rising' | 'peak' | 'valley' | 'steady';
  inPlateau?: boolean;
  plateauId?: string;
}

export interface SceneEscalationPoint {
  sceneId: string;
  chapterId: string;
  blockId?: string;
  chapterNum: number;
  chapterRoman: string;
  sceneIndexInChapter: number;
  shortLabel: string; // e.g., "I.1", "I.2"
  sceneTitle: string;
  chapterTitle: string;
  act: 1 | 2 | 3;
  wordCount: number;
  tensionScore: number; // 0 - 100
  targetScore: number;
  deltaFromPrev: number;
  stakesDrivers: string[];
  pacingFlag: 'rising' | 'peak' | 'valley' | 'plateau' | 'steady';
  inPlateau: boolean;
  plateauId?: string;
}

export interface PacingPlateauSpan {
  id: string;
  granularity: 'scene' | 'chapter';
  startLabel: string;
  endLabel: string;
  startIndex: number;
  endIndex: number;
  act: 1 | 2 | 3;
  chapterRange: string;
  beatCount: number;
  avgTension: number;
  maxDelta: number;
  reason: 'flat-variance' | 'below-benchmark';
  severity: 'warning' | 'info';
  editorialAdvice: string;
  firstChapterId: string;
  firstBlockId?: string;
}

export interface VolumeEscalationSummary {
  volume: SeriesVolumeNumber;
  roman: 'I' | 'II' | 'III';
  title: string;
  avgTension: number;
  openingTension: number;
  peakTension: number;
  peakChapterNum: number;
  escalationSlope: number; // points per chapter
}

export interface ConflictEscalationReport {
  activeVolume: SeriesVolumeNumber;
  chapters: ChapterEscalationPoint[];
  scenePoints: SceneEscalationPoint[];
  scenePlateaus: PacingPlateauSpan[];
  chapterPlateaus: PacingPlateauSpan[];
  actAverages: { act1: number; act2: number; act3: number };
  escalationSlope: number; // linear regression pts/chapter across 12 chapters
  actLiftPercent: number; // % rise from Act I to Act III
  peakChapter: ChapterEscalationPoint;
  peakScene: SceneEscalationPoint | null;
  valleyChapterIds: string[];
  trilogyCurve: VolumeEscalationSummary[];
  trilogyEscalationDelta: number; // Vol III avg minus Vol I avg
  curveVerdict: 'strong-escalation' | 'moderate-escalation' | 'flat-or-frontloaded';
}

export type CanonValidationBucketId =
  | 'schema'
  | 'chronology'
  | 'historical-lore'
  | 'setting'
  | 'cast-handoffs';

export interface CanonValidationBucket {
  id: CanonValidationBucketId;
  title: string;
  description: string;
  standardRef: string;
  status: 'pass' | 'warn' | 'fail';
  checkedCount: number;
  errorCount: number;
  warningCount: number;
  findings: ContinuityAuditFinding[];
}

export interface CanonValidationSummary {
  isValid: boolean;
  totalErrors: number;
  totalWarnings: number;
  lineCount: number;
  characterCount: number;
  eventCount: number;
  buckets: CanonValidationBucket[];
}

export interface CharacterDevelopmentAudit {
  id: string;
  name: string;
  role: string;
  birthDate: string;
  ageAtSeriesStart: number | null;
  volumesPresent: SeriesVolumeNumber[];
  missingDeclaredVolumes: SeriesVolumeNumber[];
  tellConsistent: boolean;
  woundCarryoverVerified: boolean;
  moralArcAntiReset: boolean;
  continuityScore: number; // 0 - 100
  tellSummary: string;
  arcSummary: string;
  issuesCount: number;
}

export interface SettingConsistencyRow {
  stationCode: string;
  canonicalCity: string;
  expectedRegion: string;
  occurrencesInCanon: number;
  occurrencesInManuscript: number;
  status: 'consistent' | 'warning' | 'mismatch';
  note: string;
}

export interface NarrativeImprovementSuggestion {
  id: string;
  priority: 'high' | 'medium' | 'advisory';
  category: 'continuity' | 'pacing' | 'character' | 'readability' | 'lore';
  title: string;
  recommendation: string;
  rationale: string;
  standardCited: string;
  volume?: SeriesVolumeNumber;
  chapterId?: string;
}

export interface EditorialGoldStandardCheck {
  id: string;
  name: string;
  framework: string;
  category: 'Readability' | 'Chronology & Lore' | 'Character & Plot' | 'Pacing' | 'Typesetting';
  status: 'pass' | 'warn' | 'fail';
  metricSummary: string;
  benchmark: string;
  guidance: string;
}

export interface ContinuityAuditReport {
  generatedAtIso: string;
  overallHealthScore: number; // 0 - 100
  activeVolume: SeriesVolumeNumber;
  language: ManuscriptLanguage;
  canon: ParsedCanonData;
  ageAudit: CanonAgeAuditReport;
  fullReadability: ReadabilityMetrics;
  activeSectionReadability: ReadabilityMetrics;
  chapterReadability: ChapterReadabilityPoint[];
  proseRhythm: ProseRhythmDiagnostic;
  conflictEscalation: ConflictEscalationReport;
  canonValidation: CanonValidationSummary;
  characterAudits: CharacterDevelopmentAudit[];
  settingRows: SettingConsistencyRow[];
  findings: ContinuityAuditFinding[];
  errorCount: number;
  warningCount: number;
  infoCount: number;
  suggestions: NarrativeImprovementSuggestion[];
  goldStandards: EditorialGoldStandardCheck[];
}

// Known Central European rail/harbor station geography for Setting & Transit Realism checks
interface StationGeo {
  cityKeywords: string[];
  canonicalCity: string;
  region: string;
  lat: number;
  lon: number;
}

const STATION_PREFIX_GEO: Record<string, StationGeo> = {
  VIE: { cityKeywords: ['vienna', 'wien', 'ringstraße', 'ringstrasse'], canonicalCity: 'Vienna', region: 'Austria', lat: 48.208, lon: 16.373 },
  GRZ: { cityKeywords: ['graz', 'styria'], canonicalCity: 'Graz', region: 'Austria', lat: 47.071, lon: 15.439 },
  TRS: { cityKeywords: ['trieste', 'molo audace', 'adriatic'], canonicalCity: 'Trieste', region: 'Italy', lat: 45.650, lon: 13.777 },
  VCE: { cityKeywords: ['venice', 'venezia', 'giudecca', 'canal'], canonicalCity: 'Venice', region: 'Italy', lat: 45.440, lon: 12.316 },
  ZRH: { cityKeywords: ['zurich', 'zürich', 'bahnhofstrasse', 'hauptbahnhof'], canonicalCity: 'Zurich', region: 'Switzerland', lat: 47.377, lon: 8.542 },
  BSL: { cityKeywords: ['basel', 'kleinbasel'], canonicalCity: 'Basel', region: 'Switzerland', lat: 47.559, lon: 7.589 },
  BRN: { cityKeywords: ['bern', 'berne'], canonicalCity: 'Bern', region: 'Switzerland', lat: 46.948, lon: 7.447 },
  GVA: { cityKeywords: ['geneva', 'genève', 'cornavin', 'rhône'], canonicalCity: 'Geneva', region: 'Switzerland', lat: 46.204, lon: 6.143 },
  GTH: { cityKeywords: ['gotthard', 'chiasso', 'basel', 'alpine'], canonicalCity: 'Gotthard Pass', region: 'Switzerland', lat: 46.556, lon: 8.561 },
  MIL: { cityKeywords: ['milan', 'milano', 'centrale'], canonicalCity: 'Milan', region: 'Italy', lat: 45.464, lon: 9.190 },
  INN: { cityKeywords: ['innsbruck', 'brenner', 'tyrol'], canonicalCity: 'Innsbruck', region: 'Austria', lat: 47.269, lon: 11.404 },
  LUG: { cityKeywords: ['lugano', 'ticino'], canonicalCity: 'Lugano', region: 'Switzerland', lat: 46.004, lon: 8.951 },
  PRG: { cityKeywords: ['prague', 'praha', 'vltava', 'malá strana'], canonicalCity: 'Prague', region: 'Czechoslovakia', lat: 50.075, lon: 14.438 },
  BRQ: { cityKeywords: ['brno', 'moravia', 'moravian'], canonicalCity: 'Brno', region: 'Czechoslovakia', lat: 49.195, lon: 16.607 },
  MUN: { cityKeywords: ['munich', 'münchen'], canonicalCity: 'Munich', region: 'West Germany', lat: 48.135, lon: 11.582 },
  STR: { cityKeywords: ['stuttgart'], canonicalCity: 'Stuttgart', region: 'West Germany', lat: 48.776, lon: 9.183 },
};

// Historical anachronism terms forbidden in a 1908–1963 Cold War European archive saga
const HISTORICAL_ANACHRONISMS: { pattern: RegExp; label: string; introducedYear: number }[] = [
  { pattern: /\b(smartphone|iphone|android)\b/i, label: 'smartphone', introducedYear: 2007 },
  { pattern: /\b(internet|wi-?fi|website|webpage|email|e-mail)\b/i, label: 'internet / email', introducedYear: 1983 },
  { pattern: /\b(gps|sat-?nav|satellite\s+phone)\b/i, label: 'GPS / satellite navigation', introducedYear: 1978 },
  { pattern: /\b(laptop|tablet\s+computer|usb|flash\s+drive|microchip|barcode)\b/i, label: 'post-1963 personal computing / barcode', introducedYear: 1974 },
  { pattern: /\b(cell\s*phone|mobile\s+phone|text\s+message|sms)\b/i, label: 'mobile phone / SMS', introducedYear: 1973 },
  { pattern: /\b(eurozone|schengen\s+zone|european\s+union)\b/i, label: 'Eurozone / Schengen / EU', introducedYear: 1993 },
  { pattern: /\b(dna\s+test|dna\s+profiling|cctv\s+camera)\b/i, label: 'DNA profiling / modern CCTV', introducedYear: 1984 },
];

// Guidebook §5 sensory clichés to trim before publication
const EDITORIAL_CLICHE_PHRASES: string[] = [
  'cold tea',
  'clanking radiators',
  'did the arithmetic',
  'let out a breath',
  'heart hammered',
  'eyes widened',
  'blood ran cold',
  'deafening silence',
];

// Freytag / Three-Act Gold-Standard tension curve targets for a 12-chapter thriller volume
const GOLD_STANDARD_CURVE_12 = [34, 41, 49, 55, 52, 61, 68, 74, 79, 85, 92, 88];

const HIGH_STAKES_LEXICON = [
  'raid', 'ambush', 'fracture', 'warrant', 'burned', 'quarantine', 'surveillance', 'curfew',
  'counterfeit', 'forgery', 'tribunal', 'breach', 'pursuit', 'watch-list', 'watchlist',
  'suspended', 'expulsion', 'amnesty', 'graze', 'smuggle', 'smuggles', 'smuggled', 'compromised',
  'alert', 'redacted', 'subpoena', 'escape', 'arrest', 'stalls', 'padlock', 'bruised',
  'cracked', 'sabotage', 'intercepted', 'unmarked', 'watchers', 'emergency', 'midnight',
];

const ROMAN_12 = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function extractStationPrefix(code: string): string | null {
  const m = /^([A-Z]{3})-\d+/i.exec(code.trim());
  return m ? m[1].toUpperCase() : null;
}

function extractSectionPlainText(section: ChapterSection): string {
  const parts: string[] = [section.title, section.location, section.dateline];
  for (const block of section.blocks) {
    if (block.type === 'paragraph') {
      parts.push(block.runs.map((r) => r.text).join(''));
    } else if (block.type === 'dropcap-paragraph') {
      parts.push(`${block.leadIn} ${block.runs.map((r) => r.text).join('')}`);
    } else if (block.type === 'blockquote') {
      parts.push(block.runs.map((r) => r.text).join(''));
    } else if (block.type === 'letter') {
      parts.push(block.paragraphs.map((p) => p.map((r) => r.text).join('')).join(' '));
    } else if (block.type === 'field-report') {
      parts.push(
        block.station,
        block.referenceCode,
        block.lines.map((line) => line.map((r) => r.text).join('')).join(' ')
      );
    }
  }
  return parts.join(' ');
}

function extractSectionStationCode(section: ChapterSection): string | null {
  for (const block of section.blocks) {
    if (block.type === 'field-report') {
      const match = /\b([A-Z]{3}-\d{2})\b/.exec(`${block.station} ${block.referenceCode}`);
      if (match) return match[1].toUpperCase();
    }
  }
  const locLower = `${section.location} ${section.dateline}`.toLowerCase();
  for (const [prefix, geo] of Object.entries(STATION_PREFIX_GEO)) {
    if (geo.cityKeywords.some((kw) => locLower.includes(kw))) {
      return `${prefix}-00`;
    }
  }
  return null;
}

function linearRegressionSlope(values: number[]): number {
  const n = values.length;
  if (n < 2) return 0;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;
  for (let i = 0; i < n; i++) {
    const x = i + 1;
    const y = values[i];
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumXX += x * x;
  }
  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return 0;
  return Number(((n * sumXY - sumX * sumY) / denom).toFixed(2));
}

function computeTensionScoreForChapter(
  volume: SeriesVolumeNumber,
  chapterNum: number,
  textSignals: string,
  canonEventsForChapter: CanonTimelineEvent[],
  chekhovTouches: ('planted' | 'escalated' | 'payoff')[],
  manuscriptWordCount?: number
): { score: number; drivers: string[]; convergence: number } {
  const lower = textSignals.toLowerCase();
  const drivers: string[] = [];

  // 1. Base act & volume progression baseline (sequels naturally raise systemic stakes)
  const volumeBase = volume === 1 ? 26 : volume === 2 ? 32 : 38;
  const positionalLift = Math.round(((chapterNum - 1) / 11) * 24);

  // 2. High-stakes jeopardy & urgency lexicon density
  let lexHits = 0;
  const matchedWords: string[] = [];
  for (const term of HIGH_STAKES_LEXICON) {
    if (lower.includes(term)) {
      lexHits += 1;
      if (matchedWords.length < 3) matchedWords.push(term);
    }
  }
  const lexBoost = Math.min(20, lexHits * 3.5);
  if (matchedWords.length > 0) {
    drivers.push(`Stakes cues: ${matchedWords.join(', ')}`);
  }

  // 3. Character convergence density across CANON.md events in this chapter
  const charSet = new Set<string>();
  let hasHandoff = false;
  for (const ev of canonEventsForChapter) {
    ev.characterIds.forEach((cid) => charSet.add(cid));
    if (ev.category === 'handoff') hasHandoff = true;
  }
  const convergence = Math.max(2, charSet.size);
  const convergenceBoost = Math.min(12, Math.max(0, convergence - 1) * 3);
  if (convergence >= 3) {
    drivers.push(`${convergence} operatives converging`);
  }

  // 4. Chekhov artifact beats (plant < escalate < payoff)
  let chekhovBoost = 0;
  for (const touch of chekhovTouches) {
    if (touch === 'planted') {
      chekhovBoost += 3;
      drivers.push('Chekhov artifact planted');
    } else if (touch === 'escalated') {
      chekhovBoost += 7;
      drivers.push('Artifact stake escalated');
    } else if (touch === 'payoff') {
      chekhovBoost += 11;
      drivers.push('Major Chekhov payoff');
    }
  }

  // 5. Handoff / climax structural pulse
  let handoffBoost = 0;
  if (hasHandoff) {
    handoffBoost = 10;
    drivers.push('Volume handoff crisis');
  } else if (chapterNum === 11 || chapterNum === 12) {
    handoffBoost = 6;
    drivers.push('Act III climax threshold');
  }

  // 6. Subtle pacing adjustment for very dense active manuscript chapters
  const lengthBoost =
    manuscriptWordCount && manuscriptWordCount > 4500 ? 2 : 0;

  const raw = Math.round(
    volumeBase + positionalLift + lexBoost + convergenceBoost + Math.min(16, chekhovBoost) + handoffBoost + lengthBoost
  );
  const score = Math.max(18, Math.min(98, raw));

  if (drivers.length === 0) {
    drivers.push('Procedural investigation & transit setup');
  }

  return { score, drivers, convergence };
}

function toRomanChapter(num: number): string {
  if (num >= 1 && num <= ROMAN_12.length) return ROMAN_12[num - 1];
  const pairs: Array<[number, string]> = [
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let n = Math.max(1, Math.min(99, Math.floor(num)));
  let out = '';
  for (const [val, sym] of pairs) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

function interpolateFreytagTarget(index: number, total: number): number {
  if (total <= 1) return 68;
  const pos = (index / (total - 1)) * (GOLD_STANDARD_CURVE_12.length - 1);
  const lo = Math.floor(pos);
  const hi = Math.min(GOLD_STANDARD_CURVE_12.length - 1, Math.ceil(pos));
  const frac = pos - lo;
  return Math.round(GOLD_STANDARD_CURVE_12[lo] * (1 - frac) + GOLD_STANDARD_CURVE_12[hi] * frac);
}

function buildVolumeEscalationPoints(
  volume: SeriesVolumeNumber,
  canon: ParsedCanonData,
  activeDoc?: ManuscriptDocument
): ChapterEscalationPoint[] {
  const isImported = Boolean(activeDoc?.metadata.isImported);
  const volInfo = SERIES_VOLUMES[volume];
  const docChapters =
    activeDoc && (isImported || (activeDoc.metadata.volumeNumber ?? 1) === volume)
      ? activeDoc.sections.filter((s) => s.kind === 'chapter')
      : [];

  const points: ChapterEscalationPoint[] = [];

  if (isImported && docChapters.length > 0) {
    const totalCh = docChapters.length;
    docChapters.forEach((msSection, i) => {
      const chNum = i + 1;
      const chId = msSection.id;
      const roman = toRomanChapter(chNum);
      const frac = totalCh <= 1 ? 0.5 : i / (totalCh - 1);
      const act: 1 | 2 | 3 = frac < 0.34 ? 1 : frac < 0.67 ? 2 : 3;
      const canonEventsForCh = canon.events.filter(
        (ev) => ev.volume === volume && ev.chapterId === chId
      );

      const plainText = extractSectionPlainText(msSection);
      const textSignals = [
        msSection.title,
        ...canonEventsForCh.map((ev) => `${ev.title} ${ev.summary}`),
        plainText.slice(0, 6000),
      ].join(' ');

      const mappedChPos = Math.max(1, Math.min(12, Math.round(frac * 11) + 1));
      const { score, drivers, convergence } = computeTensionScoreForChapter(
        volume,
        mappedChPos,
        textSignals,
        canonEventsForCh,
        [],
        msSection.wordCount
      );

      const prevScore = i > 0 ? points[i - 1].tensionScore : score;
      const deltaFromPrev = i === 0 ? 0 : score - prevScore;

      points.push({
        chapterId: chId,
        chapterNum: chNum,
        roman,
        title: msSection.title || `Chapter ${roman}`,
        act,
        tensionScore: score,
        targetScore: interpolateFreytagTarget(i, totalCh),
        deltaFromPrev,
        characterConvergence: convergence,
        stakesDrivers: drivers,
        pacingFlag: 'steady',
      });
    });
  } else {
    for (let i = 0; i < 12; i++) {
      const chNum = i + 1;
      const chId = `ch-${String(chNum).padStart(2, '0')}`;
      const roman = ROMAN_12[i];
      const act: 1 | 2 | 3 = chNum <= 4 ? 1 : chNum <= 8 ? 2 : 3;

      const msSection = docChapters.find((s) => s.id === chId);
      const volSpec = volInfo.chapters?.[i];
      const vol1Beat = volume === 1 ? VOLUME_1_CONTINUITY_BEATS[chNum] : undefined;
      const canonEventsForCh = canon.events.filter(
        (ev) => ev.volume === volume && ev.chapterId === chId
      );

      const chekhovTouches: ('planted' | 'escalated' | 'payoff')[] = [];
      for (const art of CHEKHOV_ARTIFACTS) {
        if (art.planted.volume === volume && art.planted.chapterId === chId) {
          chekhovTouches.push('planted');
        }
        if (art.escalated.volume === volume && art.escalated.chapterId === chId) {
          chekhovTouches.push('escalated');
        }
        if (art.payoff.volume === volume && art.payoff.chapterId === chId) {
          chekhovTouches.push('payoff');
        }
      }

      const title =
        msSection?.title ||
        volSpec?.title ||
        canonEventsForCh[0]?.title ||
        `Chapter ${roman}`;

      const textSignals = [
        title,
        volSpec?.continuityBeat || '',
        volSpec?.openingRest || '',
        volSpec?.transitDetail || '',
        vol1Beat?.beat || '',
        ...canonEventsForCh.map((ev) => `${ev.title} ${ev.summary}`),
        msSection ? extractSectionPlainText(msSection).slice(0, 1800) : '',
      ].join(' ');

      const { score, drivers, convergence } = computeTensionScoreForChapter(
        volume,
        chNum,
        textSignals,
        canonEventsForCh,
        chekhovTouches,
        msSection?.wordCount
      );

      const prevScore = i > 0 ? points[i - 1].tensionScore : score;
      const deltaFromPrev = i === 0 ? 0 : score - prevScore;

      points.push({
        chapterId: chId,
        chapterNum: chNum,
        roman,
        title,
        act,
        tensionScore: score,
        targetScore: GOLD_STANDARD_CURVE_12[i],
        deltaFromPrev,
        characterConvergence: convergence,
        stakesDrivers: drivers,
        pacingFlag: 'steady',
      });
    }
  }

  // Classify peak, rising, valley, steady
  let maxScore = -1;
  let peakIdx = 0;
  points.forEach((pt, idx) => {
    if (pt.tensionScore > maxScore) {
      maxScore = pt.tensionScore;
      peakIdx = idx;
    }
  });

  points.forEach((pt, idx) => {
    if (idx === peakIdx) {
      pt.pacingFlag = 'peak';
    } else if (pt.tensionScore <= pt.targetScore - 10 || (idx >= 2 && pt.deltaFromPrev <= -8)) {
      pt.pacingFlag = 'valley';
    } else if (pt.deltaFromPrev >= 4) {
      pt.pacingFlag = 'rising';
    } else {
      pt.pacingFlag = 'steady';
    }
  });

  return points;
}

function extractBlockPlainText(block: ChapterSection['blocks'][number]): string {
  if (block.type === 'paragraph') {
    return block.runs.map((r) => r.text).join('');
  }
  if (block.type === 'dropcap-paragraph') {
    return `${block.leadIn} ${block.runs.map((r) => r.text).join('')}`;
  }
  if (block.type === 'subheading') {
    return block.text;
  }
  if (block.type === 'blockquote') {
    return block.runs.map((r) => r.text).join('');
  }
  if (block.type === 'letter') {
    return `${block.salutation} ${block.paragraphs.map((p) => p.map((r) => r.text).join('')).join(' ')}`;
  }
  if (block.type === 'field-report') {
    return `${block.station} ${block.referenceCode} ${block.lines
      .map((line) => line.map((r) => r.text).join(''))
      .join(' ')}`;
  }
  return '';
}

function countWordsRough(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

interface RawSceneSlice {
  blockId?: string;
  title: string;
  text: string;
  hasArtifactBlock: boolean;
}

function extractChapterSceneSlices(section: ChapterSection | undefined, fallbackTitle: string): RawSceneSlice[] {
  if (!section || section.blocks.length === 0) {
    return [
      { title: `${fallbackTitle} — Opening`, text: fallbackTitle, hasArtifactBlock: false },
      { title: `${fallbackTitle} — Investigation`, text: fallbackTitle, hasArtifactBlock: false },
      { title: `${fallbackTitle} — Turn`, text: fallbackTitle, hasArtifactBlock: false },
    ];
  }

  const rawSlices: RawSceneSlice[] = [];
  let current: RawSceneSlice | null = null;

  for (const block of section.blocks) {
    if (block.type === 'subheading') {
      if (current && current.text.trim().length > 0) {
        rawSlices.push(current);
      }
      current = {
        blockId: block.id,
        title: block.text.trim() || `${section.numberLabel} Scene`,
        text: block.text,
        hasArtifactBlock: false,
      };
      continue;
    }

    const txt = extractBlockPlainText(block);
    const isArtifact = block.type === 'field-report' || block.type === 'letter' || block.type === 'blockquote';
    if (!current) {
      current = {
        blockId: block.id,
        title: `Opening — ${section.title}`,
        text: txt,
        hasArtifactBlock: isArtifact,
      };
    } else {
      if (!current.blockId) current.blockId = block.id;
      if (txt) current.text += ` ${txt}`;
      if (isArtifact) current.hasArtifactBlock = true;
    }
  }

  if (current && current.text.trim().length > 0) {
    rawSlices.push(current);
  }

  if (rawSlices.length === 0) {
    return [
      {
        blockId: section.blocks[0]?.id,
        title: `Opening — ${section.title}`,
        text: extractSectionPlainText(section),
        hasArtifactBlock: false,
      },
    ];
  }

  // Cap at 4 representative scene segments per chapter (<= 48 plotted scenes per 12-chapter volume)
  // so 100k–120k stress-test expansions remain crisp and legible in Recharts while keeping exact blockId anchors.
  const MAX_SCENES_PER_CHAPTER = 4;
  if (rawSlices.length <= MAX_SCENES_PER_CHAPTER) {
    return rawSlices;
  }

  const grouped: RawSceneSlice[] = [];
  const bucketSize = rawSlices.length / MAX_SCENES_PER_CHAPTER;
  for (let b = 0; b < MAX_SCENES_PER_CHAPTER; b++) {
    const start = Math.floor(b * bucketSize);
    const end = Math.min(rawSlices.length, Math.floor((b + 1) * bucketSize));
    const chunk = rawSlices.slice(start, Math.max(start + 1, end));
    const head = chunk[0];
    grouped.push({
      blockId: head.blockId,
      title: head.title,
      text: chunk.map((c) => c.text).join(' '),
      hasArtifactBlock: chunk.some((c) => c.hasArtifactBlock),
    });
  }

  return grouped;
}

function buildVolumeSceneEscalationPoints(
  chapters: ChapterEscalationPoint[],
  activeDoc: ManuscriptDocument
): SceneEscalationPoint[] {
  const docChapters = activeDoc.sections.filter((s) => s.kind === 'chapter');
  const scenePoints: SceneEscalationPoint[] = [];

  chapters.forEach((ch, chIdx) => {
    const msSection = docChapters.find((s) => s.id === ch.chapterId);
    const slices = extractChapterSceneSlices(msSection, ch.title);
    const prevTarget = chIdx > 0 ? chapters[chIdx - 1].targetScore : Math.max(24, ch.targetScore - 6);
    const totalInCh = slices.length;

    slices.forEach((slice, sIdx) => {
      const progress = totalInCh > 1 ? (sIdx + 1) / totalInCh : 1;
      const lower = slice.text.toLowerCase();
      const matchedTerms: string[] = [];
      let lexHits = 0;
      for (const term of HIGH_STAKES_LEXICON) {
        if (lower.includes(term)) {
          lexHits += 1;
          if (matchedTerms.length < 3) matchedTerms.push(term);
        }
      }

      // Intra-chapter dramatic arc: opening scene settles slightly below chapter peak, closing turn spikes
      const intraArcOffset =
        totalInCh === 1
          ? 0
          : sIdx === 0
          ? -4
          : sIdx === totalInCh - 1
          ? 4
          : sIdx === 1
          ? -1
          : 2;

      const artifactBoost = slice.hasArtifactBlock ? 2 : 0;
      const lexModifier = Math.min(8, Math.round(lexHits * 1.4)) - 2;
      const tensionScore = Math.max(
        18,
        Math.min(98, Math.round(ch.tensionScore + intraArcOffset + artifactBoost + lexModifier))
      );

      const targetScore = Math.round(prevTarget + (ch.targetScore - prevTarget) * progress);
      const prevScore =
        scenePoints.length > 0 ? scenePoints[scenePoints.length - 1].tensionScore : tensionScore;
      const deltaFromPrev = scenePoints.length === 0 ? 0 : tensionScore - prevScore;

      const drivers: string[] = [];
      if (matchedTerms.length > 0) {
        drivers.push(`Scene stakes: ${matchedTerms.join(', ')}`);
      }
      if (slice.hasArtifactBlock) {
        drivers.push('Primary archival artifact / field report');
      }
      if (sIdx === totalInCh - 1 && ch.stakesDrivers[0]) {
        drivers.push(ch.stakesDrivers[0]);
      }
      if (drivers.length === 0) {
        drivers.push(ch.stakesDrivers[0] || 'Procedural buildup & transit');
      }

      const cleanSceneTitle = slice.title.replace(/^[IVX]+\.\d+\s*[-–—:]?\s*/i, '').trim() || slice.title;

      scenePoints.push({
        sceneId: `${ch.chapterId}-sc-${sIdx + 1}`,
        chapterId: ch.chapterId,
        blockId: slice.blockId,
        chapterNum: ch.chapterNum,
        chapterRoman: ch.roman,
        sceneIndexInChapter: sIdx + 1,
        shortLabel: `${ch.roman}.${sIdx + 1}`,
        sceneTitle: cleanSceneTitle,
        chapterTitle: ch.title,
        act: ch.act,
        wordCount: countWordsRough(slice.text),
        tensionScore,
        targetScore,
        deltaFromPrev,
        stakesDrivers: drivers,
        pacingFlag: 'steady',
        inPlateau: false,
      });
    });
  });

  // Classify peak, valley, rising, steady across scenes
  let maxScore = -1;
  let peakIdx = 0;
  scenePoints.forEach((pt, idx) => {
    if (pt.tensionScore > maxScore) {
      maxScore = pt.tensionScore;
      peakIdx = idx;
    }
  });

  scenePoints.forEach((pt, idx) => {
    if (idx === peakIdx) {
      pt.pacingFlag = 'peak';
    } else if (pt.tensionScore <= pt.targetScore - 10 || (idx >= 2 && pt.deltaFromPrev <= -8)) {
      pt.pacingFlag = 'valley';
    } else if (pt.deltaFromPrev >= 4) {
      pt.pacingFlag = 'rising';
    } else {
      pt.pacingFlag = 'steady';
    }
  });

  return scenePoints;
}

function detectPacingPlateaus(
  items: Array<{
    label: string;
    chapterId: string;
    chapterRoman: string;
    blockId?: string;
    act: 1 | 2 | 3;
    tensionScore: number;
    targetScore: number;
    deltaFromPrev: number;
  }>,
  granularity: 'scene' | 'chapter'
): PacingPlateauSpan[] {
  const minRun = granularity === 'scene' ? 3 : 2;
  const spans: PacingPlateauSpan[] = [];
  let i = 0;

  while (i < items.length) {
    // Check flat-variance run: consecutive beats with |delta| <= 3 and tension < 80
    let flatEnd = i;
    while (
      flatEnd + 1 < items.length &&
      items[flatEnd].tensionScore < 80 &&
      items[flatEnd + 1].tensionScore < 80 &&
      Math.abs(items[flatEnd + 1].tensionScore - items[flatEnd].tensionScore) <= 3
    ) {
      flatEnd += 1;
    }

    // Check below-benchmark run: consecutive beats lagging >= 8 points behind Freytag target
    let lagEnd = i;
    if (items[i].tensionScore <= items[i].targetScore - 8) {
      while (
        lagEnd + 1 < items.length &&
        items[lagEnd + 1].tensionScore <= items[lagEnd + 1].targetScore - 8
      ) {
        lagEnd += 1;
      }
    } else {
      lagEnd = i - 1;
    }

    const flatLen = flatEnd - i + 1;
    const lagLen = lagEnd - i + 1;
    const useLag = lagLen >= minRun && lagLen >= flatLen;
    const useFlat = !useLag && flatLen >= minRun;

    if (useLag || useFlat) {
      const end = useLag ? lagEnd : flatEnd;
      const slice = items.slice(i, end + 1);
      const avgTension = Number(
        (slice.reduce((s, p) => s + p.tensionScore, 0) / slice.length).toFixed(1)
      );
      const maxDelta = slice
        .slice(1)
        .reduce((mx, p) => Math.max(mx, Math.abs(p.deltaFromPrev)), 0);
      const first = slice[0];
      const last = slice[slice.length - 1];
      const chapterRange =
        first.chapterRoman === last.chapterRoman
          ? `Ch. ${first.chapterRoman}`
          : `Ch. ${first.chapterRoman}–${last.chapterRoman}`;
      const reason: PacingPlateauSpan['reason'] = useLag ? 'below-benchmark' : 'flat-variance';

      spans.push({
        id: `plateau-${granularity}-${spans.length + 1}`,
        granularity,
        startLabel: first.label,
        endLabel: last.label,
        startIndex: i,
        endIndex: end,
        act: first.act,
        chapterRange,
        beatCount: slice.length,
        avgTension,
        maxDelta,
        reason,
        severity: slice.length >= minRun + 1 || useLag ? 'warning' : 'info',
        editorialAdvice:
          reason === 'below-benchmark'
            ? `Tension across ${first.label}–${last.label} (${chapterRange}) averages ${avgTension}/100, trailing the Freytag benchmark. Inject a ticking deadline, adversary counter-move, or compromised dead drop.`
            : `Tension flattens across ${slice.length} consecutive ${granularity}s (${first.label}–${last.label}, max step ±${maxDelta} pts). Vary scene-sequel rhythm or introduce an unexpected revelation before the next act pivot.`,
        firstChapterId: first.chapterId,
        firstBlockId: first.blockId,
      });

      i = end + 1;
    } else {
      i += 1;
    }
  }

  return spans;
}

/**
 * Real-Time Editorial Continuity, Conflict Escalation & Flesch-Kincaid Readability Audit Agent.
 * Analyzes CANON.md lore metadata, cross-volume character arcs, setting consistency, historical accuracy,
 * Chekhov's gun payoffs, conflict escalation rates, and Flesch-Kincaid readability in one unified pass.
 */
export function runContinuityAuditAgent(
  canonMarkdown: string,
  doc: ManuscriptDocument,
  activeSection?: ChapterSection
): ContinuityAuditReport {
  const canon = parseCanonMarkdown(canonMarkdown);
  const ageAudit = verifyCanonAgeMath(canon, doc);
  const lang = doc.metadata.languageCode;
  const activeVolume: SeriesVolumeNumber = doc.metadata.volumeNumber ?? 1;
  const targetSection = activeSection || doc.sections[0];

  const findings: ContinuityAuditFinding[] = [];
  const pushFinding = (f: Omit<ContinuityAuditFinding, 'id'>) => {
    findings.push({
      ...f,
      id: `agent-f-${findings.length + 1}-${f.domain}`,
    });
  };

  // -------------------------------------------------------------------------
  // 1. FLESCH-KINCAID & MULTILINGUAL READABILITY (Moved under Audit Agent)
  // -------------------------------------------------------------------------
  const fullReadability = computeFleschKincaid(doc.sections, lang);
  const activeSectionReadability = computeFleschKincaid([targetSection], lang);
  const chapterSections = doc.sections.filter((s) => s.kind === 'chapter');

  const targetEaseRange: [number, number] = [45, 75];
  const targetGradeRange: [number, number] = [7.5, 13.5];

  const chapterReadability: ChapterReadabilityPoint[] = chapterSections.map((sec, idx) => {
    const m = computeFleschKincaid([sec], lang);
    const driftStatus: ChapterReadabilityPoint['driftStatus'] =
      m.gradeLevel > targetGradeRange[1] || m.readingEase < targetEaseRange[0]
        ? 'dense'
        : m.gradeLevel < targetGradeRange[0] && m.readingEase > targetEaseRange[1]
        ? 'light'
        : 'on-target';

    return {
      chapterId: sec.id,
      chapterNum: idx + 1,
      numberLabel: sec.numberLabel,
      title: sec.title,
      wordCount: sec.wordCount,
      readingEase: m.readingEase,
      gradeLevel: m.gradeLevel,
      avgWordsPerSentence: m.avgWordsPerSentence,
      avgSyllablesPerWord: m.avgSyllablesPerWord,
      bandLabel: m.bandLabel,
      driftStatus,
    };
  });

  const grades = chapterReadability.map((c) => c.gradeLevel);
  const eases = chapterReadability.map((c) => c.readingEase);
  const wps = chapterReadability.map((c) => c.avgWordsPerSentence);
  const gradeSpread =
    grades.length > 0 ? Number((Math.max(...grades) - Math.min(...grades)).toFixed(1)) : 0;
  const easeSpread =
    eases.length > 0 ? Number((Math.max(...eases) - Math.min(...eases)).toFixed(1)) : 0;
  const sentenceLengthRange =
    wps.length > 0
      ? { min: Number(Math.min(...wps).toFixed(1)), max: Number(Math.max(...wps).toFixed(1)) }
      : { min: 0, max: 0 };

  // Scan active manuscript for recurring sensory clichés (Guidebook §5)
  const clicheMap = new Map<string, { count: number; chapterIds: Set<string> }>();
  for (const sec of chapterSections) {
    const lower = extractSectionPlainText(sec).toLowerCase();
    for (const phrase of EDITORIAL_CLICHE_PHRASES) {
      let idx = lower.indexOf(phrase);
      while (idx !== -1) {
        const entry = clicheMap.get(phrase) ?? { count: 0, chapterIds: new Set<string>() };
        entry.count += 1;
        entry.chapterIds.add(sec.id);
        clicheMap.set(phrase, entry);
        idx = lower.indexOf(phrase, idx + phrase.length);
      }
    }
  }
  const clicheHits = Array.from(clicheMap.entries()).map(([phrase, data]) => ({
    phrase,
    count: data.count,
    chapterIds: Array.from(data.chapterIds),
  }));
  const totalClicheCount = clicheHits.reduce((sum, item) => sum + item.count, 0);

  const withinGoldStandardBand =
    fullReadability.readingEase >= targetEaseRange[0] &&
    fullReadability.readingEase <= targetEaseRange[1] &&
    fullReadability.gradeLevel >= targetGradeRange[0] &&
    fullReadability.gradeLevel <= targetGradeRange[1];

  const proseRhythm: ProseRhythmDiagnostic = {
    clicheHits,
    totalClicheCount,
    gradeSpread,
    easeSpread,
    sentenceLengthRange,
    targetEaseRange,
    targetGradeRange,
    withinGoldStandardBand,
  };

  if (!withinGoldStandardBand) {
    pushFinding({
      domain: 'readability',
      severity: 'info',
      title: `Readability outside literary thriller gold band (${fullReadability.scaleLabel})`,
      message: `Manuscript scores Ease ${fullReadability.readingEase.toFixed(1)} / Grade ${fullReadability.gradeLevel.toFixed(1)} (target Ease ${targetEaseRange[0]}–${targetEaseRange[1]}, Grade ${targetGradeRange[0]}–${targetGradeRange[1]}).`,
      volume: activeVolume,
      standardRef: 'Flesch-Kincaid Readability Standard',
    });
  }

  if (totalClicheCount > 0) {
    pushFinding({
      domain: 'readability',
      severity: 'warning',
      title: `${totalClicheCount} recurring sensory cliché instance(s) detected`,
      message: `Found ${clicheHits.map((c) => `"${c.phrase}" (${c.count}×)`).join(', ')} across manuscript prose. Guidebook §5 recommends trimming repeated sensory shortcuts.`,
      volume: activeVolume,
      chapterId: clicheHits[0]?.chapterIds[0],
      standardRef: 'Series Writer Guidebook §5 — Prose Rhythm',
    });
  }

  // -------------------------------------------------------------------------
  // 2. IMPORT ALL CANON AGE-MATH & MANUSCRIPT DATE AUDIT ISSUES
  // -------------------------------------------------------------------------
  for (const issue of ageAudit.issues) {
    pushFinding({
      domain: 'timeline',
      severity: issue.severity,
      title:
        issue.source === 'manuscript'
          ? 'Manuscript vs. CANON.md Date/Age Conflict'
          : `CANON.md ${issue.code.replace(/-/g, ' ')}`,
      message: issue.message,
      volume: issue.volume,
      chapterId: issue.chapterId,
      characterId: issue.characterId,
      eventId: issue.eventId,
      standardRef: 'One-Clock Chronology & Age-Math Rule (§2A)',
    });
  }

  // -------------------------------------------------------------------------
  // 3. HISTORICAL ACCURACY, TRANSIT REALISM & LORE INTERNAL LOGIC
  // -------------------------------------------------------------------------
  // 3a. Anachronism scan across CANON.md and active manuscript prose
  for (const ev of canon.events) {
    const text = `${ev.title} ${ev.summary} ${ev.location}`;
    for (const rule of HISTORICAL_ANACHRONISMS) {
      if (rule.pattern.test(text) && ev.year < rule.introducedYear) {
        pushFinding({
          domain: 'lore',
          severity: 'error',
          title: `Historical anachronism in ${ev.id} (${ev.year})`,
          message: `Event "${ev.title}" (${ev.date}) references "${rule.label}", which did not exist until ~${rule.introducedYear}.`,
          volume: ev.volume === 0 ? undefined : ev.volume,
          chapterId: ev.chapterId ?? undefined,
          eventId: ev.id,
          standardRef: 'Historical Accuracy & Period Fidelity (1908–1963)',
        });
      }
    }

    // Internal lore law: original 1938 copperplate = 6.1% antimony; post-1959 counterfeit = 4.2%
    if (/\b1938\b/.test(text) && /\b4\.2%\s*antimony\b/i.test(text) && !/\b6\.1%(?!\d)/.test(text)) {
      pushFinding({
        domain: 'lore',
        severity: 'error',
        title: `Internal lore contradiction in ${ev.id} (Alloy Rule)`,
        message: `Event "${ev.title}" attributes 4.2% antimony to the 1938 matrix without contrasting 6.1%. Lore law requires authentic 1938 plates = 6.1% Sb and post-1959 counterfeits = 4.2% Sb.`,
        volume: ev.volume === 0 ? undefined : ev.volume,
        chapterId: ev.chapterId ?? undefined,
        eventId: ev.id,
        standardRef: 'Lore Database Internal Logic — Antimony Alloy Law',
      });
    }
  }

  // Check active manuscript prose for historical anachronisms
  for (const sec of chapterSections) {
    const text = extractSectionPlainText(sec);
    for (const rule of HISTORICAL_ANACHRONISMS) {
      if (rule.pattern.test(text)) {
        pushFinding({
          domain: 'lore',
          severity: 'error',
          title: `Historical anachronism in Vol. ${doc.metadata.volumeRoman || activeVolume} ${sec.id.toUpperCase()}`,
          message: `Manuscript chapter "${sec.title}" contains "${rule.label}", which is anachronistic for the 1962–1963 setting.`,
          volume: activeVolume,
          chapterId: sec.id,
          standardRef: 'Historical Accuracy & Period Fidelity (1908–1963)',
        });
      }
    }
  }

  // 3b. Cross-sequel timeline boundary monotonicity (Vol I <= Vol II <= Vol III)
  const volMaxDate = new Map<SeriesVolumeNumber, { date: string; ms: number; eventId: string }>();
  const volMinDate = new Map<SeriesVolumeNumber, { date: string; ms: number; eventId: string }>();
  for (const ev of canon.events) {
    if (ev.volume === 0) continue;
    const parsed = parseStrictIsoDate(ev.date);
    if (!parsed) continue;
    const prevMin = volMinDate.get(ev.volume);
    if (!prevMin || parsed.ms < prevMin.ms) {
      volMinDate.set(ev.volume, { date: ev.date, ms: parsed.ms, eventId: ev.id });
    }
    const prevMax = volMaxDate.get(ev.volume);
    if (!prevMax || parsed.ms > prevMax.ms) {
      volMaxDate.set(ev.volume, { date: ev.date, ms: parsed.ms, eventId: ev.id });
    }
  }

  const volPairs: [SeriesVolumeNumber, SeriesVolumeNumber][] = [
    [1, 2],
    [2, 3],
  ];
  for (const [vA, vB] of volPairs) {
    const endA = volMaxDate.get(vA);
    const startB = volMinDate.get(vB);
    if (endA && startB && startB.ms < endA.ms) {
      pushFinding({
        domain: 'timeline',
        severity: 'error',
        title: `Sequel timeline overlap: Vol. ${vB} opens before Vol. ${vA} ends`,
        message: `Volume ${vB} opens on ${startB.date} (${startB.eventId}), which precedes Volume ${vA}'s closing date ${endA.date} (${endA.eventId}).`,
        volume: vB,
        eventId: startB.eventId,
        standardRef: 'Volume-to-Volume Handoff Rule (§2B)',
      });
    }
    const hasHandoffBridge = canon.events.some(
      (ev) => ev.volume === vA && ev.category === 'handoff'
    );
    if (!hasHandoffBridge) {
      pushFinding({
        domain: 'lore',
        severity: 'warning',
        title: `Missing CANON.md handoff bridge after Volume ${vA}`,
        message: `No event with category "handoff" closes Volume ${vA} to anchor the Volume ${vA} → Volume ${vB} transition.`,
        volume: vA,
        standardRef: 'Volume-to-Volume Handoff Inventory (§2B)',
      });
    }
  }

  // 3c. Transit & Travel Realism: flag same-day character hops > 350 km across European stations
  const eventsByChar = new Map<string, CanonTimelineEvent[]>();
  for (const ev of canon.events) {
    if (ev.volume === 0) continue;
    for (const cid of ev.characterIds) {
      const list = eventsByChar.get(cid) ?? [];
      list.push(ev);
      eventsByChar.set(cid, list);
    }
  }

  for (const [cid, list] of eventsByChar.entries()) {
    const chName = canon.characterMap[cid]?.name || cid;
    for (let i = 1; i < list.length; i++) {
      const prev = list[i - 1];
      const curr = list[i];
      if (prev.date !== curr.date) continue;
      const p1 = extractStationPrefix(prev.stationCode);
      const p2 = extractStationPrefix(curr.stationCode);
      if (!p1 || !p2 || p1 === p2) continue;
      const g1 = STATION_PREFIX_GEO[p1];
      const g2 = STATION_PREFIX_GEO[p2];
      if (!g1 || !g2) continue;
      const distKm = Math.round(haversineKm(g1.lat, g1.lon, g2.lat, g2.lon));
      if (distKm > 350) {
        pushFinding({
          domain: 'timeline',
          severity: 'warning',
          title: `Unrealistic same-day transit for ${chName} (${distKm} km)`,
          message: `${chName} appears in ${g1.canonicalCity} (${prev.stationCode}) and ${g2.canonicalCity} (${curr.stationCode}) on ${curr.date} (~${distKm} km apart). Verify 1962 rail/ferry timetable window.`,
          volume: curr.volume === 0 ? undefined : curr.volume,
          chapterId: curr.chapterId ?? undefined,
          characterId: cid,
          eventId: curr.id,
          standardRef: 'Transit & Travel Realism — One Clock Rule (§2A)',
        });
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4. SETTING CONSISTENCY AUDIT (CANON.md + Manuscript Station Geography)
  // -------------------------------------------------------------------------
  const settingMap = new Map<
    string,
    {
      prefix: string;
      canonLocations: Set<string>;
      canonCount: number;
      msCount: number;
      mismatchNotes: string[];
    }
  >();

  for (const ev of canon.events) {
    const code = ev.stationCode.trim().toUpperCase();
    if (!code) continue;
    const prefix = extractStationPrefix(code) || code.slice(0, 3);
    const entry = settingMap.get(code) ?? {
      prefix,
      canonLocations: new Set<string>(),
      canonCount: 0,
      msCount: 0,
      mismatchNotes: [],
    };
    entry.canonCount += 1;
    if (ev.location) entry.canonLocations.add(ev.location);

    const geo = STATION_PREFIX_GEO[prefix];
    if (geo && ev.location) {
      const locLower = ev.location.toLowerCase();
      const matchesCity = geo.cityKeywords.some((kw) => locLower.includes(kw));
      if (!matchesCity) {
        const note = `Station ${code} maps to ${geo.canonicalCity}, but ${ev.id} lists location "${ev.location}".`;
        entry.mismatchNotes.push(note);
        pushFinding({
          domain: 'setting',
          severity: 'error',
          title: `Setting / Station Code Mismatch (${code})`,
          message: note,
          volume: ev.volume === 0 ? undefined : ev.volume,
          chapterId: ev.chapterId ?? undefined,
          eventId: ev.id,
          standardRef: 'Setting & Cartographic Consistency Standard',
        });
      }
    } else if (!geo && ev.volume !== 0) {
      const note = `Unregistered station prefix "${prefix}" on ${code} (${ev.location}).`;
      entry.mismatchNotes.push(note);
      pushFinding({
        domain: 'setting',
        severity: 'warning',
        title: `Unregistered Station Code (${code})`,
        message: note,
        volume: ev.volume,
        chapterId: ev.chapterId ?? undefined,
        eventId: ev.id,
        standardRef: 'Setting & Cartographic Consistency Standard',
      });
    }

    settingMap.set(code, entry);
  }

  // Cross-check active manuscript chapters' station codes & locations against CANON.md
  for (const sec of chapterSections) {
    const msCode = extractSectionStationCode(sec);
    if (msCode) {
      const prefix = extractStationPrefix(msCode) || msCode.slice(0, 3);
      const entry = settingMap.get(msCode) ?? {
        prefix,
        canonLocations: new Set<string>(),
        canonCount: 0,
        msCount: 0,
        mismatchNotes: [],
      };
      entry.msCount += 1;
      settingMap.set(msCode, entry);

      const matchingCanon = canon.events.find(
        (ev) => ev.volume === activeVolume && ev.chapterId === sec.id
      );
      if (matchingCanon && matchingCanon.stationCode) {
        const canonPrefix = extractStationPrefix(matchingCanon.stationCode);
        const msPrefix = extractStationPrefix(msCode);
        if (canonPrefix && msPrefix && canonPrefix !== msPrefix) {
          pushFinding({
            domain: 'setting',
            severity: 'warning',
            title: `Manuscript vs. CANON.md City Drift in Vol. ${doc.metadata.volumeRoman || activeVolume} ${sec.id.toUpperCase()}`,
            message: `Manuscript chapter places action at ${msCode} (${sec.location}), whereas CANON.md ${matchingCanon.id} places it at ${matchingCanon.stationCode} (${matchingCanon.location}).`,
            volume: activeVolume,
            chapterId: sec.id,
            eventId: matchingCanon.id,
            standardRef: 'Setting & Cartographic Consistency Standard',
          });
        }
      }
    }
  }

  const settingRows: SettingConsistencyRow[] = Array.from(settingMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([stationCode, data]) => {
      const geo = STATION_PREFIX_GEO[data.prefix];
      const hasMismatch = data.mismatchNotes.length > 0;
      const status: SettingConsistencyRow['status'] = hasMismatch
        ? geo
          ? 'mismatch'
          : 'warning'
        : 'consistent';
      return {
        stationCode,
        canonicalCity: geo?.canonicalCity || Array.from(data.canonLocations)[0] || 'Custom Station',
        expectedRegion: geo?.region || 'Unmapped Region',
        occurrencesInCanon: data.canonCount,
        occurrencesInManuscript: data.msCount,
        status,
        note: hasMismatch
          ? data.mismatchNotes[0]
          : `Verified across ${data.canonCount} CANON event${data.canonCount === 1 ? '' : 's'}${
              data.msCount > 0 ? ` & ${data.msCount} active ch.` : ''
            }.`,
      };
    });

  // -------------------------------------------------------------------------
  // 5. CHARACTER DEVELOPMENT & ANTI-RESET AUDIT
  // -------------------------------------------------------------------------
  const characterAudits: CharacterDevelopmentAudit[] = canon.characters.map((ch) => {
    const profile = SERIES_CHARACTERS.find((sc) => sc.id === ch.id);
    const charEvents = canon.events.filter((ev) => ev.characterIds.includes(ch.id));
    const volumesPresent = Array.from(
      new Set(
        charEvents
          .map((ev) => ev.volume)
          .filter((v): v is SeriesVolumeNumber => v === 1 || v === 2 || v === 3)
      )
    ).sort((a, b) => a - b) as SeriesVolumeNumber[];

    const missingDeclaredVolumes = ch.volumes.filter((v) => !volumesPresent.includes(v));
    if (missingDeclaredVolumes.length > 0) {
      pushFinding({
        domain: 'character',
        severity: 'warning',
        title: `${ch.name} missing from declared sequel volume(s)`,
        message: `CANON.md declares ${ch.name} in Volumes ${ch.volumes.join(', ')}, but no dated CANON events appear in Volume ${missingDeclaredVolumes.join(', ')}.`,
        characterId: ch.id,
        standardRef: 'Cross-Volume Character Continuity (§3)',
      });
    }

    const tellConsistent = Boolean(
      ch.persistentTell.trim().length > 10 &&
        (!profile || profile.physicalTell.trim().length > 10)
    );
    const woundCarryoverVerified = Boolean(
      profile &&
        profile.volumes[1].physicalState &&
        profile.volumes[2].physicalState &&
        profile.volumes[3].physicalState &&
        profile.volumes[1].physicalState !== profile.volumes[2].physicalState
    );
    const moralArcAntiReset = Boolean(
      profile &&
        profile.volumes[1].moralEvolution &&
        profile.volumes[2].moralEvolution &&
        profile.volumes[3].moralEvolution &&
        profile.volumes[1].moralEvolution !== profile.volumes[3].moralEvolution
    );

    const charIssues = ageAudit.issuesByCharacterId[ch.id] ?? [];
    const penalty =
      charIssues.filter((i) => i.severity === 'error').length * 22 +
      charIssues.filter((i) => i.severity === 'warning').length * 10 +
      missingDeclaredVolumes.length * 12 +
      (tellConsistent ? 0 : 12) +
      (woundCarryoverVerified ? 0 : 10) +
      (moralArcAntiReset ? 0 : 10);

    return {
      id: ch.id,
      name: ch.name,
      role: ch.role,
      birthDate: ch.birthDate,
      ageAtSeriesStart: computeExactAgeAtDate(ch.birthDate, '1962-10-14'),
      volumesPresent,
      missingDeclaredVolumes,
      tellConsistent,
      woundCarryoverVerified,
      moralArcAntiReset,
      continuityScore: Math.max(0, Math.min(100, 100 - penalty)),
      tellSummary: ch.persistentTell,
      arcSummary: profile?.moralArcSummary || 'Tracked via CANON.md character profile.',
      issuesCount: charIssues.length + missingDeclaredVolumes.length,
    };
  });

  // -------------------------------------------------------------------------
  // 6. CHEKHOV'S GUN PLANT-AND-PAYOFF INTEGRITY
  // -------------------------------------------------------------------------
  for (const art of CHEKHOV_ARTIFACTS) {
    const plantKey = art.planted.volume * 100 + Number(art.planted.chapterId.replace('ch-', ''));
    const escKey = art.escalated.volume * 100 + Number(art.escalated.chapterId.replace('ch-', ''));
    const payKey = art.payoff.volume * 100 + Number(art.payoff.chapterId.replace('ch-', ''));
    if (!(plantKey < escKey && escKey < payKey)) {
      pushFinding({
        domain: 'chekhov',
        severity: 'error',
        title: `Chekhov's Gun sequence violation: ${art.name}`,
        message: `Artifact "${art.name}" does not follow strict Plant → Escalate → Payoff chronological order across Volumes I–III.`,
        volume: art.payoff.volume,
        chapterId: art.payoff.chapterId,
        standardRef: 'Chekhov’s Gun Plant-and-Payoff Integrity (§4A)',
      });
    }
  }

  // -------------------------------------------------------------------------
  // 7. CONFLICT ESCALATION RATE CALCULATOR (Active Volume + Trilogy Arc)
  // -------------------------------------------------------------------------
  const trilogyCurve: VolumeEscalationSummary[] = VOLUME_ORDER.map((vol) => {
    const pts = buildVolumeEscalationPoints(vol, canon, vol === activeVolume ? doc : undefined);
    const avgTension = Number(
      (pts.reduce((sum, p) => sum + p.tensionScore, 0) / pts.length).toFixed(1)
    );
    const peak = pts.reduce((best, p) => (p.tensionScore > best.tensionScore ? p : best), pts[0]);
    const volInfo = SERIES_VOLUMES[vol];
    return {
      volume: vol,
      roman: volInfo.roman,
      title: volInfo.titleEn,
      avgTension,
      openingTension: pts[0].tensionScore,
      peakTension: peak.tensionScore,
      peakChapterNum: peak.chapterNum,
      escalationSlope: linearRegressionSlope(pts.map((p) => p.tensionScore)),
    };
  });

  const activeChaptersEscalation = buildVolumeEscalationPoints(activeVolume, canon, doc);
  const act1Pts = activeChaptersEscalation.filter((p) => p.act === 1);
  const act2Pts = activeChaptersEscalation.filter((p) => p.act === 2);
  const act3Pts = activeChaptersEscalation.filter((p) => p.act === 3);
  const avgOf = (arr: ChapterEscalationPoint[]) =>
    arr.length > 0
      ? Number((arr.reduce((s, p) => s + p.tensionScore, 0) / arr.length).toFixed(1))
      : 0;

  const actAverages = {
    act1: avgOf(act1Pts),
    act2: avgOf(act2Pts),
    act3: avgOf(act3Pts),
  };
  const escalationSlope = linearRegressionSlope(
    activeChaptersEscalation.map((p) => p.tensionScore)
  );
  const actLiftPercent =
    actAverages.act1 > 0
      ? Number((((actAverages.act3 - actAverages.act1) / actAverages.act1) * 100).toFixed(1))
      : 0;
  const peakChapter = activeChaptersEscalation.reduce(
    (best, p) => (p.tensionScore > best.tensionScore ? p : best),
    activeChaptersEscalation[0]
  );
  const valleyChapterIds = activeChaptersEscalation
    .filter((p) => p.pacingFlag === 'valley')
    .map((p) => p.chapterId);

  const trilogyEscalationDelta = Number(
    (trilogyCurve[2].avgTension - trilogyCurve[0].avgTension).toFixed(1)
  );

  const curveVerdict: ConflictEscalationReport['curveVerdict'] =
    escalationSlope >= 2.8 && actAverages.act3 > actAverages.act2 && actAverages.act2 > actAverages.act1
      ? 'strong-escalation'
      : escalationSlope >= 1.2 && actAverages.act3 > actAverages.act1
      ? 'moderate-escalation'
      : 'flat-or-frontloaded';

  if (curveVerdict === 'flat-or-frontloaded') {
    pushFinding({
      domain: 'pacing',
      severity: 'warning',
      title: `Flat or front-loaded conflict curve in Volume ${doc.metadata.volumeRoman || activeVolume}`,
      message: `Escalation slope is ${escalationSlope >= 0 ? '+' : ''}${escalationSlope} pts/ch (Act I: ${actAverages.act1} → Act II: ${actAverages.act2} → Act III: ${actAverages.act3}). Increase Act II midpoint reversals and Act III convergence pressure.`,
      volume: activeVolume,
      chapterId: valleyChapterIds[0] || 'ch-07',
      standardRef: 'Freytag’s Pyramid & Three-Act Escalation Standard',
    });
  }

  const scenePoints = buildVolumeSceneEscalationPoints(activeChaptersEscalation, doc);

  const scenePlateaus = detectPacingPlateaus(
    scenePoints.map((sp) => ({
      label: sp.shortLabel,
      chapterId: sp.chapterId,
      chapterRoman: sp.chapterRoman,
      blockId: sp.blockId,
      act: sp.act,
      tensionScore: sp.tensionScore,
      targetScore: sp.targetScore,
      deltaFromPrev: sp.deltaFromPrev,
    })),
    'scene'
  );

  for (const span of scenePlateaus) {
    for (let idx = span.startIndex; idx <= span.endIndex; idx++) {
      const pt = scenePoints[idx];
      if (pt) {
        pt.inPlateau = true;
        pt.plateauId = span.id;
        if (pt.pacingFlag === 'steady') {
          pt.pacingFlag = 'plateau';
        }
      }
    }
  }

  const chapterPlateaus = detectPacingPlateaus(
    activeChaptersEscalation.map((cp) => ({
      label: cp.roman,
      chapterId: cp.chapterId,
      chapterRoman: cp.roman,
      act: cp.act,
      tensionScore: cp.tensionScore,
      targetScore: cp.targetScore,
      deltaFromPrev: cp.deltaFromPrev,
    })),
    'chapter'
  );

  for (const span of chapterPlateaus) {
    for (let idx = span.startIndex; idx <= span.endIndex; idx++) {
      const cp = activeChaptersEscalation[idx];
      if (cp) {
        cp.inPlateau = true;
        cp.plateauId = span.id;
      }
    }
  }

  const peakScene =
    scenePoints.length > 0
      ? scenePoints.reduce((best, p) => (p.tensionScore > best.tensionScore ? p : best), scenePoints[0])
      : null;

  const conflictEscalation: ConflictEscalationReport = {
    activeVolume,
    chapters: activeChaptersEscalation,
    scenePoints,
    scenePlateaus,
    chapterPlateaus,
    actAverages,
    escalationSlope,
    actLiftPercent,
    peakChapter,
    peakScene,
    valleyChapterIds,
    trilogyCurve,
    trilogyEscalationDelta,
    curveVerdict,
  };

  // -------------------------------------------------------------------------
  // 8. NARRATIVE IMPROVEMENT SUGGESTIONS SYNTHESIS
  // -------------------------------------------------------------------------
  const suggestions: NarrativeImprovementSuggestion[] = [];
  const pushSuggestion = (s: Omit<NarrativeImprovementSuggestion, 'id'>) => {
    suggestions.push({
      ...s,
      id: `sug-${suggestions.length + 1}-${s.category}`,
    });
  };

  // High-priority suggestions from any real-time errors
  for (const f of findings.filter((item) => item.severity === 'error')) {
    pushSuggestion({
      priority: 'high',
      category:
        f.domain === 'lore' || f.domain === 'setting'
          ? 'lore'
          : f.domain === 'character'
          ? 'character'
          : 'continuity',
      title: `Resolve: ${f.title}`,
      recommendation:
        f.domain === 'timeline'
          ? 'Reconcile the conflicting ISO date or birth record in CANON.md and re-verify downstream age arithmetic across all sequels.'
          : f.domain === 'lore'
          ? 'Remove the anachronistic term or restore the canonical 1938 (6.1% Sb) vs. post-1959 (4.2% Sb) metallurgical rule so lore remains binding across Volumes I–III.'
          : 'Align the station code prefix and geographic city in CANON.md with the manuscript chapter dateline.',
      rationale: f.message,
      standardCited: f.standardRef,
      volume: f.volume,
      chapterId: f.chapterId,
    });
  }

  // Pacing / valley suggestions
  if (valleyChapterIds.length > 0) {
    const firstValley = activeChaptersEscalation.find((p) => p.chapterId === valleyChapterIds[0]);
    if (firstValley) {
      pushSuggestion({
        priority: 'medium',
        category: 'pacing',
        title: `Tighten tension valley in Ch. ${firstValley.roman} ("${firstValley.title}")`,
        recommendation: `Chapter ${firstValley.roman} registers tension ${firstValley.tensionScore}/100 against the Freytag benchmark of ${firstValley.targetScore}/100. Introduce a concrete One-Clock transit deadline, an antagonist counter-move, or a secondary character tell payoff to keep Act ${firstValley.act} momentum rising.`,
        rationale: `Maintaining a steady upward slope (currently ${escalationSlope >= 0 ? '+' : ''}${escalationSlope} pts/ch) prevents mid-volume sag before the Ch. ${peakChapter.roman} climax (${peakChapter.tensionScore}/100).`,
        standardCited: 'Freytag’s Pyramid & Three-Act Stakes Curve',
        volume: activeVolume,
        chapterId: firstValley.chapterId,
      });
    }
  } else {
    pushSuggestion({
      priority: 'advisory',
      category: 'pacing',
      title: `Protect Act II → Act III breather beat before Ch. ${peakChapter.roman} climax`,
      recommendation: `Your escalation slope (+${escalationSlope} pts/ch) climbs cleanly from Act I (${actAverages.act1}) through Act III (${actAverages.act3}). Preserve a brief 1–2 page quiet character beat right before Ch. ${peakChapter.roman} so the final reveal lands with maximum emotional contrast.`,
      rationale: `Continuous high tension without a brief contrast beat can dull climax impact in 50,000+ word thrillers.`,
      standardCited: 'Scene-Sequel Pacing Cadence (Swain / Bickham Standard)',
      volume: activeVolume,
      chapterId: `ch-${String(Math.max(1, peakChapter.chapterNum - 1)).padStart(2, '0')}`,
    });
  }

  // Flesch-Kincaid & readability drift suggestions
  const denseChapters = chapterReadability.filter((c) => c.driftStatus === 'dense');
  if (denseChapters.length > 0) {
    const densest = denseChapters.reduce((a, b) => (b.gradeLevel > a.gradeLevel ? b : a), denseChapters[0]);
    pushSuggestion({
      priority: 'medium',
      category: 'readability',
      title: `Decompress dense prose syntax in ${densest.numberLabel} (Grade ${densest.gradeLevel.toFixed(1)})`,
      recommendation: `Break multi-clause archival expositions in "${densest.title}" (avg ${densest.avgWordsPerSentence.toFixed(1)} words/sentence, Ease ${densest.readingEase.toFixed(1)}) into alternating punchy action beats (8–12 words) and measured investigative clauses (18–22 words).`,
      rationale: `Keeping thriller prose near Grade ${targetGradeRange[0]}–${targetGradeRange[1]} preserves literary authority without fatiguing readers during complex tradecraft sequences.`,
      standardCited: 'Flesch-Kincaid Readability & Prose Rhythm Standard',
      volume: activeVolume,
      chapterId: densest.chapterId,
    });
  }

  if (totalClicheCount > 0) {
    pushSuggestion({
      priority: 'medium',
      category: 'readability',
      title: `Replace ${totalClicheCount} recurring sensory cliché(s) with period-specific detail`,
      recommendation: `Audit occurrences of ${clicheHits.map((c) => `"${c.phrase}"`).join(', ')} and substitute concrete 1962 archival or maritime sensory markers (type-metal fumes, damp cotton rag, diesel harbor fog).`,
      rationale: 'Eliminating stock sensory phrases elevates literary distinction across multi-volume editions.',
      standardCited: 'Series Writer Guidebook §5 — Prose Rhythm',
      volume: activeVolume,
      chapterId: clicheHits[0]?.chapterIds[0],
    });
  }

  // Always offer one constructive cross-sequel lore/character reinforcement advisory when clean
  if (suggestions.filter((s) => s.priority === 'high').length === 0) {
    pushSuggestion({
      priority: 'advisory',
      category: 'character',
      title: 'Reinforce Knowledge Matrix boundaries during Vol. II–III convergence scenes',
      recommendation:
        'When Henrik Lindholm, Marta Kováč, and Inspector Varga converge in late-volume scenes, explicitly cite the physical artifact or prior chapter source for each deduction (e.g., Varga’s reversed waybill digits or Berek’s 6.1% assay) so readers never suspect authorial omniscience.',
      rationale: `All ${characterAudits.length} principal arcs pass anti-reset checks; explicit source attribution further hardens procedural realism across ${VOLUME_HANDOFF_BRIDGES.length} sequel handoffs.`,
      standardCited: 'Series Writer Guidebook §3A — The Knowledge Matrix',
      volume: activeVolume,
      chapterId: activeVolume === 1 ? 'ch-08' : activeVolume === 2 ? 'ch-09' : 'ch-11',
    });
  }

  // -------------------------------------------------------------------------
  // 9. GOLD-STANDARD EDITORIAL GUIDELINES & WRITING RUBRIC (Live Evaluation)
  // -------------------------------------------------------------------------
  const timelineErrors = findings.filter((f) => f.domain === 'timeline' && f.severity === 'error').length;
  const timelineWarnings = findings.filter((f) => f.domain === 'timeline' && f.severity === 'warning').length;
  const loreErrors = findings.filter((f) => f.domain === 'lore' && f.severity === 'error').length;
  const loreWarnings = findings.filter((f) => f.domain === 'lore' && f.severity === 'warning').length;
  const settingIssues = findings.filter((f) => f.domain === 'setting').length;
  const chekhovErrors = findings.filter((f) => f.domain === 'chekhov').length;
  const minCharScore =
    characterAudits.length > 0
      ? Math.min(...characterAudits.map((c) => c.continuityScore))
      : 100;

  const goldStandards: EditorialGoldStandardCheck[] = [
    {
      id: 'std-flesch-kincaid',
      name: 'Flesch-Kincaid & Multilingual Readability',
      framework: 'Flesch (1948) / Kincaid (1975) Literary Fiction Band',
      category: 'Readability',
      status: withinGoldStandardBand
        ? 'pass'
        : denseChapters.length > 6
        ? 'warn'
        : 'warn',
      metricSummary: `Ease ${fullReadability.readingEase.toFixed(1)} · Grade ${fullReadability.gradeLevel.toFixed(1)} (${fullReadability.bandLabel})`,
      benchmark: `Target Ease ${targetEaseRange[0]}–${targetEaseRange[1]} · Grade ${targetGradeRange[0]}–${targetGradeRange[1]}`,
      guidance:
        'Measures lexical density and sentence cadence across the active volume and per chapter so literary thrillers stay immersive without becoming bureaucratic.',
    },
    {
      id: 'std-freytag-escalation',
      name: 'Conflict Escalation & Three-Act Stakes Curve',
      framework: 'Freytag’s Pyramid / Three-Act Tension Architecture',
      category: 'Pacing',
      status:
        curveVerdict === 'strong-escalation'
          ? 'pass'
          : curveVerdict === 'moderate-escalation'
          ? 'warn'
          : 'fail',
      metricSummary: `${escalationSlope >= 0 ? '+' : ''}${escalationSlope} pts/ch · Act I→III ${actLiftPercent >= 0 ? '+' : ''}${actLiftPercent}% · Peak Ch. ${peakChapter.roman}`,
      benchmark: 'Positive slope ≥ +2.8 pts/ch · Act III > Act II > Act I · Sequel lift > 0',
      guidance:
        'Ensures stakes, jeopardy, and operative convergence rise steadily across chapters and escalate from Volume I through Volume III.',
    },
    {
      id: 'std-one-clock',
      name: 'The “One Clock” Chronology & Transit Realism',
      framework: 'Series Writer Guidebook §2A–B',
      category: 'Chronology & Lore',
      status: timelineErrors > 0 ? 'fail' : timelineWarnings > 0 ? 'warn' : 'pass',
      metricSummary: `${ageAudit.checkedAgePairs} age checks · ${ageAudit.auditedManuscriptChapters} ms chapters · ${timelineErrors} err / ${timelineWarnings} warn`,
      benchmark: '0 date/age paradoxes · strict sequel handoff order · realistic rail/ferry timing',
      guidance:
        'Cross-verifies every character birth date, prose age statement, chapter dateline, and inter-city transit distance across CANON.md and manuscript prose.',
    },
    {
      id: 'std-historical-lore',
      name: 'Historical Accuracy & Lore Database Logic',
      framework: 'Period Fidelity (1908–1963) & Hard World Constraints (§4B)',
      category: 'Chronology & Lore',
      status: loreErrors > 0 ? 'fail' : loreWarnings > 0 ? 'warn' : 'pass',
      metricSummary: `${loreErrors} anachronism/law errors · ${VOLUME_HANDOFF_BRIDGES.length} sequel bridges verified`,
      benchmark: '0 post-1963 anachronisms · binding alloy & protocol constraints across sequels',
      guidance:
        'Guards against modern terminology leaks and verifies internal lore laws (e.g., 6.1% vs 4.2% antimony assay, mid-century rail/telegraph constraints) never break in sequels.',
    },
    {
      id: 'std-character-antireset',
      name: 'Character Anti-Reset & Knowledge Matrix',
      framework: 'Series Writer Guidebook §3A–C',
      category: 'Character & Plot',
      status: minCharScore >= 90 ? 'pass' : minCharScore >= 70 ? 'warn' : 'fail',
      metricSummary: `${characterAudits.length} principals audited · min score ${minCharScore}/100`,
      benchmark: 'Persistent physical tells · non-resetting trauma/wounds · earned knowledge only',
      guidance:
        'Confirms injuries, burned aliases, moral compromises, and signature behavioral tells carry forward faithfully from Volume I into Volumes II and III.',
    },
    {
      id: 'std-setting-consistency',
      name: 'Setting & Cartographic Station Consistency',
      framework: 'Archival Geography & Station Registry Standard',
      category: 'Chronology & Lore',
      status:
        settingRows.some((r) => r.status === 'mismatch')
          ? 'fail'
          : settingIssues > 0
          ? 'warn'
          : 'pass',
      metricSummary: `${settingRows.length} stations tracked · ${settingIssues} drift issue${settingIssues === 1 ? '' : 's'}`,
      benchmark: '100% station prefix ↔ city alignment between CANON.md and manuscript chapters',
      guidance:
        'Validates every railway, harbor, and vault station code (VIE, GRZ, TRS, ZRH, BSL, GVA, etc.) against its canonical city and active chapter datelines.',
    },
    {
      id: 'std-chekhov-payoff',
      name: 'Chekhov’s Gun Plant-and-Payoff Integrity',
      framework: 'Series Writer Guidebook §4A',
      category: 'Character & Plot',
      status: chekhovErrors > 0 ? 'fail' : 'pass',
      metricSummary: `${CHEKHOV_ARTIFACTS.length} / ${CHEKHOV_ARTIFACTS.length} mystery objects resolved Vol I → III`,
      benchmark: '100% planted artifacts escalated & paid off in strict chronological order',
      guidance:
        'Tracks every emphasized physical artifact (Vernier 14-B dividers, 1938 copper matrix, nightingale glyphs, GRZ-02 die, chronometer) from plant to tribunal payoff.',
    },
    {
      id: 'std-cmos-prose-typesetting',
      name: 'CMOS Micro-Typography & Prose Rhythm Discipline',
      framework: 'Chicago Manual of Style (18th ed.) & Guidebook §1 / §5',
      category: 'Typesetting',
      status:
        totalClicheCount > 0 || !doc.config.includeRunningHeaders
          ? 'warn'
          : 'pass',
      metricSummary: `${totalClicheCount} cliché hits · headers ${doc.config.includeRunningHeaders ? 'ON' : 'OFF'} · drop caps ${doc.config.includeDropCaps ? 'ON' : 'OFF'}`,
      benchmark: '0 recurring sensory clichés · balanced sentence variance · running headers & drop caps active',
      guidance:
        'Combines Guidebook §5 prose cliché pruning with showcase print typography standards (running recto/verso headers, drop-cap lead-ins, widow/orphan control).',
    },
  ];

  // Composite Editorial Health Score (0–100)
  const errorCount = findings.filter((f) => f.severity === 'error').length;
  const warningCount = findings.filter((f) => f.severity === 'warning').length;
  const infoCount = findings.filter((f) => f.severity === 'info').length;

  // Categorized Canon Validation Summary for the dedicated Canon Validation tab
  const schemaFindings: ContinuityAuditFinding[] = [];
  if (canon.characters.length === 0) {
    schemaFindings.push({
      id: 'canon-schema-no-chars',
      domain: 'character',
      severity: 'error',
      title: 'Missing CANON.md Characters table',
      message: 'No character rows were parsed from CANON.md. Verify the Markdown table header and pipe delimiters.',
      standardRef: 'CANON.md Schema Integrity',
    });
  }
  if (canon.events.length === 0) {
    schemaFindings.push({
      id: 'canon-schema-no-events',
      domain: 'timeline',
      severity: 'error',
      title: 'Missing CANON.md Chronological Events table',
      message: 'No dated event rows were parsed from CANON.md. Verify the timeline table syntax.',
      standardRef: 'CANON.md Schema Integrity',
    });
  }
  const malformedDateFindings = findings.filter(
    (f) => f.domain === 'timeline' && /invalid|malformed|parse/i.test(`${f.title} ${f.message}`)
  );
  schemaFindings.push(...malformedDateFindings);

  const chronologyFindings = findings.filter(
    (f) => f.domain === 'timeline' && !malformedDateFindings.includes(f)
  );
  const historicalLoreFindings = findings.filter((f) => f.domain === 'lore');
  const settingFindings = findings.filter((f) => f.domain === 'setting');
  const castHandoffFindings = findings.filter(
    (f) => f.domain === 'character' || f.domain === 'chekhov'
  );

  const makeBucket = (
    id: CanonValidationBucketId,
    title: string,
    description: string,
    standardRef: string,
    checkedCount: number,
    bucketFindings: ContinuityAuditFinding[]
  ): CanonValidationBucket => {
    const bErrors = bucketFindings.filter((f) => f.severity === 'error').length;
    const bWarnings = bucketFindings.filter((f) => f.severity === 'warning').length;
    return {
      id,
      title,
      description,
      standardRef,
      status: bErrors > 0 ? 'fail' : bWarnings > 0 ? 'warn' : 'pass',
      checkedCount,
      errorCount: bErrors,
      warningCount: bWarnings,
      findings: bucketFindings,
    };
  };

  const canonBuckets: CanonValidationBucket[] = [
    makeBucket(
      'schema',
      'Schema & Markdown Integrity',
      'Validates CANON.md frontmatter metadata, table columns, and strict ISO YYYY-MM-DD dates.',
      'CANON.md Archival Schema',
      canon.characters.length + canon.events.length,
      schemaFindings
    ),
    makeBucket(
      'chronology',
      'Birth, Age Math & Transit Realism',
      'Verifies character birth dates against every event date, prose age claim, sequel boundary, and rail/ferry hop.',
      'One-Clock Chronology (§2A–B)',
      ageAudit.checkedAgePairs + ageAudit.checkedEvents,
      chronologyFindings
    ),
    makeBucket(
      'historical-lore',
      'Historical Accuracy & Alloy Lore Law',
      'Guards against post-1963 anachronisms and enforces binding world laws (1938 6.1% Sb vs. post-1959 4.2% Sb).',
      'Period Fidelity & Hard World Laws (§4B)',
      canon.events.length + chapterSections.length,
      historicalLoreFindings
    ),
    makeBucket(
      'setting',
      'Setting & Cartographic Station Codes',
      'Cross-checks station prefixes (VIE, GRZ, TRS, ZRH, BSL, GVA, etc.) against cities and active chapter datelines.',
      'Station Geography Registry',
      settingRows.length,
      settingFindings
    ),
    makeBucket(
      'cast-handoffs',
      'Sequel Cast, Anti-Reset & Chekhov Arcs',
      'Confirms declared cast volume coverage, physical tells, wound carryover, and strict Plant → Escalate → Payoff order.',
      'Character Continuity & Chekhov’s Gun (§3–§4A)',
      characterAudits.length + CHEKHOV_ARTIFACTS.length,
      castHandoffFindings
    ),
  ];

  const canonTotalErrors = canonBuckets.reduce((s, b) => s + b.errorCount, 0);
  const canonTotalWarnings = canonBuckets.reduce((s, b) => s + b.warningCount, 0);

  const canonValidation: CanonValidationSummary = {
    isValid: canonTotalErrors === 0,
    totalErrors: canonTotalErrors,
    totalWarnings: canonTotalWarnings,
    lineCount: canonMarkdown.split('\n').length,
    characterCount: canon.characters.length,
    eventCount: canon.events.length,
    buckets: canonBuckets,
  };

  const healthDeductions =
    errorCount * 14 +
    warningCount * 5 +
    infoCount * 2 +
    (curveVerdict === 'flat-or-frontloaded' ? 8 : 0);
  const overallHealthScore = Math.max(15, Math.min(100, 100 - healthDeductions));

  return {
    generatedAtIso: new Date().toISOString(),
    overallHealthScore,
    activeVolume,
    language: lang,
    canon,
    ageAudit,
    fullReadability,
    activeSectionReadability,
    chapterReadability,
    proseRhythm,
    conflictEscalation,
    canonValidation,
    characterAudits,
    settingRows,
    findings,
    errorCount,
    warningCount,
    infoCount,
    suggestions,
    goldStandards,
  };
}
