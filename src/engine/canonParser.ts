import { ManuscriptDocument, SeriesVolumeNumber } from '../types/manuscript';
import { SERIES_CHARACTERS, SERIES_VOLUMES } from './seriesData';

export type CanonEventCategory = 'birth' | 'life-event' | 'appearance' | 'handoff';

export type CanonAgeIssueSeverity = 'error' | 'warning';

export type CanonAgeIssueCode =
  | 'invalid-birth-date'
  | 'invalid-event-date'
  | 'birth-date-mismatch'
  | 'missing-birth-event'
  | 'duplicate-birth-event'
  | 'event-before-birth'
  | 'stated-age-mismatch'
  | 'implausible-age'
  | 'unknown-character'
  | 'chronology-order'
  | 'manuscript-dateline-mismatch'
  | 'manuscript-age-mismatch';

export interface CanonAgeAuditIssue {
  id: string;
  code: CanonAgeIssueCode;
  severity: CanonAgeIssueSeverity;
  source: 'canon' | 'manuscript';
  characterId?: string;
  eventId?: string;
  chapterId?: string;
  volume?: SeriesVolumeNumber;
  expectedAge?: number | null;
  statedAge?: number;
  message: string;
}

export interface CanonAgeAuditReport {
  isConsistent: boolean;
  hasErrors: boolean;
  errorCount: number;
  warningCount: number;
  checkedCharacters: number;
  checkedEvents: number;
  checkedAgePairs: number;
  verifiedProseAges: number;
  auditedManuscriptChapters: number;
  issues: CanonAgeAuditIssue[];
  issuesByCharacterId: Record<string, CanonAgeAuditIssue[]>;
  issuesByEventId: Record<string, CanonAgeAuditIssue[]>;
}

export interface CanonSeriesHeader {
  series: string;
  code: string;
  calendarSpan: string;
  trilogyWindow: string;
  clockRule: string;
}

export interface CanonCharacterRecord {
  id: string;
  name: string;
  birthDate: string; // ISO YYYY-MM-DD
  birthYear: number;
  birthplace: string;
  nationality: string;
  role: string;
  persistentTell: string;
  firstAppearance: string;
  volumes: SeriesVolumeNumber[];
}

export interface CanonTimelineEvent {
  id: string;
  date: string; // ISO YYYY-MM-DD
  year: number;
  timestampMs: number;
  era: string;
  category: CanonEventCategory;
  volume: 0 | SeriesVolumeNumber; // 0 = pre-series
  chapterId: string | null;
  location: string;
  stationCode: string;
  characterIds: string[];
  title: string;
  summary: string;
}

export interface ChapterAppearanceSlot {
  volume: SeriesVolumeNumber;
  chapterNum: number;
  chapterId: string;
  chapterRoman: string;
  chapterTitle: string;
  stationCode: string;
  dateline: string;
  role: 'lead' | 'counterpart' | 'mentioned' | null;
}

export interface ParsedCanonData {
  header: CanonSeriesHeader;
  characters: CanonCharacterRecord[];
  characterMap: Record<string, CanonCharacterRecord>;
  events: CanonTimelineEvent[];
  appearancesByChar: Record<string, ChapterAppearanceSlot[]>;
  minYear: number;
  maxYear: number;
  chronologyValid: boolean;
  parseWarnings: string[];
}

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

// Volume I base chapter character pairings (mirroring manuscriptBuilder.ts CHAPTER_BASES)
const VOL1_CHAPTER_CAST: {
  num: number;
  stationCode: string;
  dateline: string;
  title: string;
  leadId: string;
  counterpartId: string;
}[] = [
  { num: 1, stationCode: 'VIE-04', dateline: '14 Oct 1962', title: 'The Copperplate Inventory at Ringstrasse', leadId: 'char-lindholm', counterpartId: 'char-kovac' },
  { num: 2, stationCode: 'GRZ-02', dateline: '12 Nov 1962', title: 'The Double-Sealed Crate in Graz', leadId: 'char-lindholm', counterpartId: 'char-varga' },
  { num: 3, stationCode: 'TRS-07', dateline: '13 Nov 1962', title: 'Morning Fog and Soundings at Trieste', leadId: 'char-kovac', counterpartId: 'char-berek' },
  { num: 4, stationCode: 'VCE-01', dateline: '14 Nov 1962', title: 'Venetian Rag Paper & Diplomatic Stamps', leadId: 'char-berek', counterpartId: 'char-orell' },
  { num: 5, stationCode: 'GTH-09', dateline: '15 Nov 1962', title: 'Midnight Express Through Gotthard', leadId: 'char-lindholm', counterpartId: 'char-orell' },
  { num: 6, stationCode: 'ZRH-03', dateline: '15 Nov 1962', title: 'Zurich Vault #47 & Far East Relay', leadId: 'char-orell', counterpartId: 'char-lindholm' },
  { num: 7, stationCode: 'BRN-05', dateline: '16 Nov 1962', title: 'The Bern Telegraph Outage', leadId: 'char-kovac', counterpartId: 'char-varga' },
  { num: 8, stationCode: 'BSL-08', dateline: '17 Nov 1962', title: 'The Antimony Assay in Kleinbasel', leadId: 'char-berek', counterpartId: 'char-kovac' },
  { num: 9, stationCode: 'GVA-06', dateline: '17 Nov 1962', title: 'Geneva Compass Rose & Customs Hold', leadId: 'char-varga', counterpartId: 'char-orell' },
  { num: 10, stationCode: 'INN-10', dateline: '18 Nov 1962', title: 'Brenner Pass Credentials Flagged', leadId: 'char-lindholm', counterpartId: 'char-kovac' },
  { num: 11, stationCode: 'ZRH-11', dateline: '19 Nov 1962', title: 'Eighteen Minutes Past the Curfew', leadId: 'char-orell', counterpartId: 'char-lindholm' },
  { num: 12, stationCode: 'ZRH-12', dateline: '19 Nov 1962', title: 'Platform 14 Southbound Departure', leadId: 'char-lindholm', counterpartId: 'char-varga' },
];

interface StrictIsoDate {
  year: number;
  month: number;
  day: number;
  ms: number;
}

export function parseStrictIsoDate(iso: string): StrictIsoDate | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day, ms: dt.getTime() };
}

function parseIsoDateMs(iso: string): number {
  const parsed = parseStrictIsoDate(iso);
  if (parsed) return parsed.ms;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return Date.UTC(1962, 0, 1);
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function computeSignedAgeAtDate(birthIso: string, targetIso: string): number | null {
  const b = parseStrictIsoDate(birthIso);
  const t = parseStrictIsoDate(targetIso);
  if (!b || !t) return null;
  let age = t.year - b.year;
  if (t.month < b.month || (t.month === b.month && t.day < b.day)) {
    age -= 1;
  }
  return age;
}

export function computeExactAgeAtDate(birthIso: string, targetIso: string): number | null {
  const signed = computeSignedAgeAtDate(birthIso, targetIso);
  return signed === null || signed < 0 ? null : signed;
}

export function formatArchivalDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return iso;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabel = months[Number(m[2]) - 1] || m[2];
  return `${Number(m[3])} ${monthLabel} ${m[1]}`;
}

function splitMarkdownTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

function parseMarkdownTable(sectionText: string): Record<string, string>[] {
  const lines = sectionText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith('|'));
  if (lines.length < 3) return [];

  const headers = splitMarkdownTableRow(lines[0]).map((h) => h.toLowerCase());
  const rows: Record<string, string>[] = [];

  for (let i = 2; i < lines.length; i++) {
    const cells = splitMarkdownTableRow(lines[i]);
    if (cells.length === 0) continue;
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = cells[idx] ?? '';
    });
    rows.push(obj);
  }
  return rows;
}

function extractSection(markdown: string, heading: string): string {
  const lines = markdown.split(/\r?\n/);
  const target = heading.trim().toLowerCase();
  let capturing = false;
  const captured: string[] = [];

  for (const line of lines) {
    const h2Match = /^##\s+(.+?)\s*$/.exec(line);
    if (h2Match) {
      if (capturing) break;
      if (h2Match[1].trim().toLowerCase() === target) {
        capturing = true;
      }
      continue;
    }
    if (capturing) {
      captured.push(line);
    }
  }

  return captured.join('\n');
}

function parseFrontmatter(markdown: string): CanonSeriesHeader {
  const defaults: CanonSeriesHeader = {
    series: 'The Meridian Dossier Trilogy',
    code: 'MERIDIAN-1962',
    calendarSpan: '1908-11-22 to 1963-02-14',
    trilogyWindow: '1962-10-14 to 1963-02-14',
    clockRule: 'One Clock — strict continuous European rail, ferry, and telegraph transit timing',
  };
  const fmMatch = /^---\s*\n([\s\S]*?)\n---/.exec(markdown);
  if (!fmMatch) return defaults;
  const block = fmMatch[1];
  const getField = (key: string): string | undefined => {
    const r = new RegExp(`^${key}:\\s*(.+)$`, 'm');
    const m = r.exec(block);
    return m ? m[1].trim() : undefined;
  };
  return {
    series: getField('series') || defaults.series,
    code: getField('code') || defaults.code,
    calendarSpan: getField('calendar_span') || defaults.calendarSpan,
    trilogyWindow: getField('trilogy_window') || defaults.trilogyWindow,
    clockRule: getField('clock_rule') || defaults.clockRule,
  };
}

function normalizeCharacterIdFromName(name: string, characters: CanonCharacterRecord[]): string | null {
  const lower = name.toLowerCase();
  const found = characters.find(
    (c) =>
      c.name.toLowerCase() === lower ||
      lower.includes(c.name.split(' ').slice(-1)[0].toLowerCase())
  );
  return found ? found.id : null;
}

function buildAppearancesMatrix(
  characters: CanonCharacterRecord[],
  events: CanonTimelineEvent[]
): Record<string, ChapterAppearanceSlot[]> {
  const out: Record<string, ChapterAppearanceSlot[]> = {};
  for (const ch of characters) {
    out[ch.id] = [];
  }

  // Helper to mark role per volume+chapter
  const volumes: SeriesVolumeNumber[] = [1, 2, 3];

  for (const vol of volumes) {
    const volInfo = SERIES_VOLUMES[vol];
    for (let idx = 0; idx < 12; idx++) {
      const chNum = idx + 1;
      const chId = `ch-${String(chNum).padStart(2, '0')}`;
      const chRoman = ROMAN_NUMERALS[idx];

      let leadId: string | null = null;
      let counterpartId: string | null = null;
      let title = '';
      let stationCode = '';
      let dateline = '';

      if (vol === 1) {
        const spec = VOL1_CHAPTER_CAST[idx];
        leadId = spec.leadId;
        counterpartId = spec.counterpartId;
        title = spec.title;
        stationCode = spec.stationCode;
        dateline = spec.dateline;
      } else {
        const spec = volInfo.chapters?.[idx];
        if (spec) {
          leadId = normalizeCharacterIdFromName(spec.protagonist, characters);
          counterpartId = normalizeCharacterIdFromName(spec.counterpart, characters);
          title = spec.title;
          stationCode = spec.stationCode;
          dateline = spec.dateline;
        }
      }

      // Check CANON.md events referencing this exact volume & chapter for additional mentioned appearances
      const chapterEvents = events.filter((e) => e.volume === vol && e.chapterId === chId);
      const eventCharIds = new Set<string>();
      for (const ev of chapterEvents) {
        ev.characterIds.forEach((cid) => eventCharIds.add(cid));
      }

      for (const ch of characters) {
        let role: ChapterAppearanceSlot['role'] = null;
        if (leadId === ch.id) role = 'lead';
        else if (counterpartId === ch.id) role = 'counterpart';
        else if (eventCharIds.has(ch.id)) role = 'mentioned';

        out[ch.id].push({
          volume: vol,
          chapterNum: chNum,
          chapterId: chId,
          chapterRoman: chRoman,
          chapterTitle: title,
          stationCode,
          dateline,
          role,
        });
      }
    }
  }

  return out;
}

export function parseCanonMarkdown(rawMarkdown: string): ParsedCanonData {
  const parseWarnings: string[] = [];
  const header = parseFrontmatter(rawMarkdown);

  // 1. Parse ## Characters table
  const charRows = parseMarkdownTable(extractSection(rawMarkdown, 'Characters'));
  const characters: CanonCharacterRecord[] = [];
  const characterMap: Record<string, CanonCharacterRecord> = {};

  for (const row of charRows) {
    const id = row['id'];
    const name = row['name'];
    if (!id || !name) continue;
    const birthDate = row['birth date'] || '1920-01-01';
    const birthYearMatch = /^(\d{4})/.exec(birthDate);
    const birthYear = birthYearMatch ? Number(birthYearMatch[1]) : 1920;
    const volNums = (row['volumes'] || '1, 2, 3')
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n): n is SeriesVolumeNumber => n === 1 || n === 2 || n === 3);

    const record: CanonCharacterRecord = {
      id,
      name,
      birthDate,
      birthYear,
      birthplace: row['birthplace'] || 'Unknown',
      nationality: row['nationality'] || '',
      role: row['role'] || '',
      persistentTell: row['persistent tell'] || '',
      firstAppearance: row['first appearance'] || 'Vol. I Ch. I',
      volumes: volNums.length > 0 ? volNums : [1, 2, 3],
    };
    characters.push(record);
    characterMap[id] = record;
  }

  if (characters.length === 0) {
    parseWarnings.push('No characters parsed from ## Characters table; falling back to series cast registry.');
    for (const sc of SERIES_CHARACTERS) {
      const rec: CanonCharacterRecord = {
        id: sc.id,
        name: sc.name,
        birthDate: '1920-01-01',
        birthYear: 1920,
        birthplace: 'Central Europe',
        nationality: '',
        role: sc.role,
        persistentTell: sc.physicalTell,
        firstAppearance: 'Vol. I Ch. I',
        volumes: [1, 2, 3],
      };
      characters.push(rec);
      characterMap[rec.id] = rec;
    }
  }

  // 2. Parse ## Chronological Events table
  const evRows = parseMarkdownTable(extractSection(rawMarkdown, 'Chronological Events'));
  const rawEvents: CanonTimelineEvent[] = [];

  for (const row of evRows) {
    const id = row['id'];
    const date = row['date'];
    const title = row['title'];
    if (!id || !date || !title) continue;

    const yearMatch = /^(\d{4})/.exec(date);
    const year = yearMatch ? Number(yearMatch[1]) : 1962;
    const rawCat = (row['category'] || 'appearance').toLowerCase();
    const category: CanonEventCategory =
      rawCat === 'birth' || rawCat === 'life-event' || rawCat === 'handoff'
        ? rawCat
        : 'appearance';

    const rawVol = Number(row['volume'] || '0');
    const volume: 0 | SeriesVolumeNumber =
      rawVol === 1 || rawVol === 2 || rawVol === 3 ? rawVol : 0;

    const chRaw = (row['chapter'] || '').trim();
    const chapterId = chRaw && chRaw !== '-' ? chRaw : null;

    const characterIds = (row['characters'] || '')
      .split(',')
      .map((s) => s.trim())
      .filter((cid) => cid.length > 0);

    rawEvents.push({
      id,
      date,
      year,
      timestampMs: parseIsoDateMs(date),
      era: row['era'] || (volume === 0 ? 'Pre-Series' : `Volume ${ROMAN_NUMERALS[volume - 1]}`),
      category,
      volume,
      chapterId,
      location: row['location'] || '',
      stationCode: row['station'] || '',
      characterIds,
      title,
      summary: row['summary'] || '',
    });
  }

  // Check if CANON.md rows were strictly non-decreasing chronologically
  let chronologyValid = true;
  for (let i = 1; i < rawEvents.length; i++) {
    if (rawEvents[i].timestampMs < rawEvents[i - 1].timestampMs) {
      chronologyValid = false;
      parseWarnings.push(
        `Out-of-order date in CANON.md: ${rawEvents[i].id} (${rawEvents[i].date}) precedes ${rawEvents[i - 1].id} (${rawEvents[i - 1].date}). Auto-sorted in timeline.`
      );
    }
  }

  const events = [...rawEvents].sort((a, b) => a.timestampMs - b.timestampMs);

  const allYears = [
    ...characters.map((c) => c.birthYear),
    ...events.map((e) => e.year),
  ];
  const minYear = allYears.length > 0 ? Math.min(...allYears) : 1908;
  const maxYear = allYears.length > 0 ? Math.max(...allYears) : 1963;

  const appearancesByChar = buildAppearancesMatrix(characters, events);

  return {
    header,
    characters,
    characterMap,
    events,
    appearancesByChar,
    minYear,
    maxYear,
    chronologyValid,
    parseWarnings,
  };
}

const WORD_UNITS: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
};

const WORD_TENS: Record<string, number> = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

function parseAgeToken(raw: string): number | null {
  const cleaned = raw.trim().toLowerCase();
  if (/^\d{1,3}$/.test(cleaned)) {
    return Number(cleaned);
  }
  if (cleaned in WORD_UNITS) return WORD_UNITS[cleaned];
  if (cleaned in WORD_TENS) return WORD_TENS[cleaned];
  const parts = cleaned.split(/[-\s]+/).filter(Boolean);
  if (parts.length === 2 && parts[0] in WORD_TENS && parts[1] in WORD_UNITS) {
    return WORD_TENS[parts[0]] + WORD_UNITS[parts[1]];
  }
  return null;
}

interface ExtractedProseAge {
  statedAge: number;
  index: number;
  rawMatch: string;
}

function extractStatedAgesFromProse(text: string): ExtractedProseAge[] {
  const results: ExtractedProseAge[] = [];
  const ageWordPattern =
    '(?:\\d{1,3}|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[-\\s](?:one|two|three|four|five|six|seven|eight|nine))?|nineteen|eighteen|seventeen|sixteen|fifteen|fourteen|thirteen|twelve|eleven|ten|nine|eight|seven|six|five|four|three|two|one|zero)';

  const patterns = [
    new RegExp(`\\b(${ageWordPattern})[-\\s]year[-\\s]old\\b`, 'gi'),
    new RegExp(`\\b(?:at\\s+age|aged|age)\\s+(${ageWordPattern})\\b`, 'gi'),
  ];

  for (const regex of patterns) {
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      const parsed = parseAgeToken(match[1]);
      if (parsed !== null && parsed >= 0 && parsed <= 150) {
        results.push({
          statedAge: parsed,
          index: match.index,
          rawMatch: match[0],
        });
      }
    }
  }

  return results;
}

function resolveCharacterForProseAge(
  text: string,
  matchIndex: number,
  candidateIds: string[],
  characterMap: Record<string, CanonCharacterRecord>
): CanonCharacterRecord | null {
  const windowStart = Math.max(0, matchIndex - 55);
  const windowEnd = Math.min(text.length, matchIndex + 75);
  const snippet = text.slice(windowStart, windowEnd).toLowerCase();

  let best: { char: CanonCharacterRecord; dist: number } | null = null;
  for (const cid of candidateIds) {
    const ch = characterMap[cid];
    if (!ch) continue;
    const tokens = ch.name
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 3 && !['dr.', 'agent', 'inspector'].includes(t));
    for (const token of tokens) {
      const pos = snippet.indexOf(token);
      if (pos !== -1) {
        const absolutePos = windowStart + pos;
        const dist = Math.abs(absolutePos - matchIndex);
        if (!best || dist < best.dist) {
          best = { char: ch, dist };
        }
      }
    }
  }

  if (best) return best.char;
  if (candidateIds.length === 1) {
    return characterMap[candidateIds[0]] ?? null;
  }
  return null;
}

const ARCHIVAL_MONTH_MAP: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

function parseManuscriptDatelineIso(dateline: string): string | null {
  const isoMatch = /\b(\d{4}-\d{2}-\d{2})\b/.exec(dateline);
  if (isoMatch && parseStrictIsoDate(isoMatch[1])) {
    return isoMatch[1];
  }
  const dmyMatch = /\b(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})\b/.exec(dateline);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = ARCHIVAL_MONTH_MAP[dmyMatch[2].toLowerCase()];
    const year = Number(dmyMatch[3]);
    if (month) {
      const iso = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return parseStrictIsoDate(iso) ? iso : null;
    }
  }
  return null;
}

function extractChapterPlainText(section: ManuscriptDocument['sections'][number]): string {
  const chunks: string[] = [section.title];
  for (const block of section.blocks) {
    if (block.type === 'paragraph') {
      chunks.push(block.runs.map((r) => r.text).join(''));
    } else if (block.type === 'dropcap-paragraph') {
      chunks.push(`${block.leadIn} ${block.runs.map((r) => r.text).join('')}`);
    } else if (block.type === 'blockquote') {
      chunks.push(block.runs.map((r) => r.text).join(''));
    } else if (block.type === 'letter') {
      chunks.push(block.paragraphs.map((p) => p.map((r) => r.text).join('')).join(' '));
    }
  }
  return chunks.join('\n');
}

/**
 * Verifies character age math, birth/event date logic in CANON.md, and optionally audits the
 * active ManuscriptDocument's chapter datelines and prose age references against canonical records.
 */
export function verifyCanonAgeMath(
  canon: ParsedCanonData,
  doc?: ManuscriptDocument
): CanonAgeAuditReport {
  const issues: CanonAgeAuditIssue[] = [];
  const issuesByCharacterId: Record<string, CanonAgeAuditIssue[]> = {};
  const issuesByEventId: Record<string, CanonAgeAuditIssue[]> = {};
  let checkedAgePairs = 0;
  let verifiedProseAges = 0;
  let auditedManuscriptChapters = 0;

  const pushIssue = (issue: Omit<CanonAgeAuditIssue, 'id'>) => {
    const full: CanonAgeAuditIssue = {
      ...issue,
      id: `audit-${issues.length + 1}-${issue.code}`,
    };
    issues.push(full);
    if (full.characterId) {
      if (!issuesByCharacterId[full.characterId]) {
        issuesByCharacterId[full.characterId] = [];
      }
      issuesByCharacterId[full.characterId].push(full);
    }
    if (full.eventId) {
      if (!issuesByEventId[full.eventId]) {
        issuesByEventId[full.eventId] = [];
      }
      issuesByEventId[full.eventId].push(full);
    }
  };

  // 1. Validate character birth dates in ## Characters
  const validBirthByChar = new Map<string, StrictIsoDate>();
  for (const ch of canon.characters) {
    const parsedBirth = parseStrictIsoDate(ch.birthDate);
    if (!parsedBirth) {
      pushIssue({
        code: 'invalid-birth-date',
        severity: 'error',
        source: 'canon',
        characterId: ch.id,
        message: `${ch.name} has an invalid ISO birth date ("${ch.birthDate}"). Expected a valid YYYY-MM-DD calendar date.`,
      });
    } else {
      validBirthByChar.set(ch.id, parsedBirth);
    }
  }

  // 2. Track birth events per character and audit every chronological event
  const birthEventsByChar = new Map<string, CanonTimelineEvent[]>();

  for (const ev of canon.events) {
    const parsedEvDate = parseStrictIsoDate(ev.date);
    if (!parsedEvDate) {
      pushIssue({
        code: 'invalid-event-date',
        severity: 'error',
        source: 'canon',
        eventId: ev.id,
        chapterId: ev.chapterId ?? undefined,
        volume: ev.volume === 0 ? undefined : ev.volume,
        message: `Event ${ev.id} ("${ev.title}") has an invalid ISO date ("${ev.date}").`,
      });
    }

    for (const cid of ev.characterIds) {
      const ch = canon.characterMap[cid];
      if (!ch) {
        pushIssue({
          code: 'unknown-character',
          severity: 'error',
          source: 'canon',
          eventId: ev.id,
          characterId: cid,
          message: `Event ${ev.id} ("${ev.title}") references unknown character ID "${cid}" not defined in ## Characters.`,
        });
        continue;
      }

      if (ev.category === 'birth') {
        const list = birthEventsByChar.get(cid) ?? [];
        list.push(ev);
        birthEventsByChar.set(cid, list);

        if (parsedEvDate && validBirthByChar.has(cid) && ev.date !== ch.birthDate) {
          pushIssue({
            code: 'birth-date-mismatch',
            severity: 'error',
            source: 'canon',
            characterId: cid,
            eventId: ev.id,
            message: `Birth event ${ev.id} date (${ev.date}) conflicts with ${ch.name}'s registry birth date (${ch.birthDate}).`,
          });
        }
        continue;
      }

      if (!parsedEvDate || !validBirthByChar.has(cid)) continue;

      checkedAgePairs += 1;
      const signedAge = computeSignedAgeAtDate(ch.birthDate, ev.date);
      if (signedAge === null) continue;

      if (signedAge < 0) {
        pushIssue({
          code: 'event-before-birth',
          severity: 'error',
          source: 'canon',
          characterId: cid,
          eventId: ev.id,
          chapterId: ev.chapterId ?? undefined,
          volume: ev.volume === 0 ? undefined : ev.volume,
          expectedAge: signedAge,
          message: `${ch.name} (born ${ch.birthDate}) appears in "${ev.title}" on ${ev.date}, before birth (computed age ${signedAge}).`,
        });
      } else if (signedAge > 110) {
        pushIssue({
          code: 'implausible-age',
          severity: 'error',
          source: 'canon',
          characterId: cid,
          eventId: ev.id,
          expectedAge: signedAge,
          message: `${ch.name} (born ${ch.birthDate}) would be ${signedAge} years old on ${ev.date} in "${ev.title}".`,
        });
      } else if (signedAge < 12 && (ev.volume > 0 || ev.category === 'handoff' || ev.category === 'life-event')) {
        pushIssue({
          code: 'implausible-age',
          severity: 'warning',
          source: 'canon',
          characterId: cid,
          eventId: ev.id,
          chapterId: ev.chapterId ?? undefined,
          volume: ev.volume === 0 ? undefined : ev.volume,
          expectedAge: signedAge,
          message: `${ch.name} (born ${ch.birthDate}) is only age ${signedAge} on ${ev.date} during "${ev.title}". Verify career/trilogy age logic.`,
        });
      }
    }

    // 3. Cross-check any explicit age statements in event title/summary prose
    if (parsedEvDate) {
      const combinedText = `${ev.title}. ${ev.summary}`;
      const proseAges = extractStatedAgesFromProse(combinedText);
      for (const item of proseAges) {
        const targetChar = resolveCharacterForProseAge(
          combinedText,
          item.index,
          ev.characterIds,
          canon.characterMap
        );
        if (!targetChar || !validBirthByChar.has(targetChar.id)) continue;

        const actualAge = computeSignedAgeAtDate(targetChar.birthDate, ev.date);
        if (actualAge === null) continue;

        verifiedProseAges += 1;
        if (actualAge !== item.statedAge) {
          pushIssue({
            code: 'stated-age-mismatch',
            severity: 'error',
            source: 'canon',
            characterId: targetChar.id,
            eventId: ev.id,
            chapterId: ev.chapterId ?? undefined,
            volume: ev.volume === 0 ? undefined : ev.volume,
            expectedAge: actualAge,
            statedAge: item.statedAge,
            message: `Prose in ${ev.id} states "${item.rawMatch}" (age ${item.statedAge}) for ${targetChar.name}, but ${targetChar.birthDate} → ${ev.date} yields age ${actualAge}.`,
          });
        }
      }
    }
  }

  // 4. Verify each character has exactly one birth event in Chronological Events
  for (const ch of canon.characters) {
    const births = birthEventsByChar.get(ch.id) ?? [];
    if (births.length === 0) {
      pushIssue({
        code: 'missing-birth-event',
        severity: 'warning',
        source: 'canon',
        characterId: ch.id,
        message: `${ch.name} (born ${ch.birthDate}) has no matching "birth" row in ## Chronological Events.`,
      });
    } else if (births.length > 1) {
      for (const bEv of births) {
        pushIssue({
          code: 'duplicate-birth-event',
          severity: 'error',
          source: 'canon',
          characterId: ch.id,
          eventId: bEv.id,
          message: `${ch.name} has ${births.length} birth events in CANON.md (${births.map((e) => e.id).join(', ')}).`,
        });
      }
    }
  }

  // 5. Surface non-monotonic CANON.md event order
  if (!canon.chronologyValid) {
    for (const warning of canon.parseWarnings) {
      if (warning.startsWith('Out-of-order date in CANON.md:')) {
        const idMatch = /CANON\.md:\s+([^\s(]+)/.exec(warning);
        pushIssue({
          code: 'chronology-order',
          severity: 'warning',
          source: 'canon',
          eventId: idMatch?.[1],
          message: warning,
        });
      }
    }
  }

  // 6. Manuscript Auditing: cross-check active ManuscriptDocument chapters & prose ages against CANON.md
  if (doc) {
    const activeVol = doc.metadata.volumeNumber ?? 1;
    const chapterSections = doc.sections.filter((s) => s.kind === 'chapter');
    auditedManuscriptChapters = chapterSections.length;
    const allCharIds = canon.characters.map((c) => c.id);

    for (const sec of chapterSections) {
      const msIsoDate = parseManuscriptDatelineIso(sec.dateline);
      const matchingCanonEvents = canon.events.filter(
        (ev) => ev.volume === activeVol && ev.chapterId === sec.id
      );

      if (msIsoDate) {
        for (const ev of matchingCanonEvents) {
          if (parseStrictIsoDate(ev.date) && ev.date !== msIsoDate) {
            pushIssue({
              code: 'manuscript-dateline-mismatch',
              severity: 'warning',
              source: 'manuscript',
              eventId: ev.id,
              chapterId: sec.id,
              volume: activeVol,
              message: `Manuscript Vol. ${doc.metadata.volumeRoman || activeVol} ${sec.id.toUpperCase()} dateline (${msIsoDate}) differs from CANON.md event ${ev.id} (${ev.date}).`,
            });
          }
        }

        // Audit any explicit prose age mentions inside the manuscript chapter text
        const chapterText = extractChapterPlainText(sec);
        const chapterProseAges = extractStatedAgesFromProse(chapterText);
        for (const item of chapterProseAges) {
          const targetChar = resolveCharacterForProseAge(
            chapterText,
            item.index,
            allCharIds,
            canon.characterMap
          );
          if (!targetChar || !validBirthByChar.has(targetChar.id)) continue;

          const actualAge = computeSignedAgeAtDate(targetChar.birthDate, msIsoDate);
          if (actualAge === null) continue;

          verifiedProseAges += 1;
          if (actualAge !== item.statedAge) {
            pushIssue({
              code: 'manuscript-age-mismatch',
              severity: 'error',
              source: 'manuscript',
              characterId: targetChar.id,
              chapterId: sec.id,
              volume: activeVol,
              expectedAge: actualAge,
              statedAge: item.statedAge,
              message: `Manuscript Vol. ${doc.metadata.volumeRoman || activeVol} ${sec.id.toUpperCase()} states "${item.rawMatch}" for ${targetChar.name}, but CANON.md birth date ${targetChar.birthDate} on ${msIsoDate} gives age ${actualAge}.`,
            });
          }
        }
      }
    }
  }

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;

  return {
    isConsistent: errorCount === 0 && warningCount === 0,
    hasErrors: errorCount > 0,
    errorCount,
    warningCount,
    checkedCharacters: canon.characters.length,
    checkedEvents: canon.events.length,
    checkedAgePairs,
    verifiedProseAges,
    auditedManuscriptChapters,
    issues,
    issuesByCharacterId,
    issuesByEventId,
  };
}

/**
 * Convenience helper that parses raw CANON.md markdown and runs full character age-math
 * and optional manuscript auditing in one call.
 */
export function verifyCanonMarkdownAgeMath(
  rawMarkdown: string,
  doc?: ManuscriptDocument
): CanonAgeAuditReport {
  return verifyCanonAgeMath(parseCanonMarkdown(rawMarkdown), doc);
}
