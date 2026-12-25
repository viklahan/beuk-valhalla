import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CorpusSize } from '../../types/manuscript';
import type { ExpectedSection } from './types';

export const SEEDED_MOLE_META = {
  title: 'THE GLASS HARBOR',
  subtitle: 'A Novel of the Estuary',
  author: 'A. N. Testwriter',
  imprint: 'Parser Stress Specimen',
  isbn: '978-0-00000-000-0',
  bcp47: 'en-US',
  direction: 'ltr' as const,
} as const;

export interface SeededMoleSectionSlice {
  id: string;
  kind: 'frontmatter' | 'chapter' | 'appendix';
  numberLabel: string;
  title: string;
  heading: string;
  paragraphs: string[];
  sceneBreaks: Array<{ blockIndex: number; glyph: string }>;
}

export interface ParsedSeededMole {
  size: CorpusSize;
  rawText: string;
  lines: string[];
  chapterTitles: string[];
  expectedSections: ExpectedSection[];
  sections: SeededMoleSectionSlice[];
}

const EXPANDED_EXTRA_SCENES_PER_CHAPTER = 4; // 3 original + 4 appended = 7 scenes/chapter (~122k words total)
const SCENE_BREAK_VARIANTS = [
  '* * *',
  '#  #  #',
  '~ ~ ~',
  '                                  ***',
] as const;

const SCENE_BREAK_RE = /^\s*(\*\s*\*\s*\*|#\s+#\s+#|~\s*~\s*~)\s*$/;
const PART_DIVIDER_RE = /^\s*(PART\s+(?:ONE|II)|part\s+three)\b/i;
const RUNNING_HEADER_RE = /^(THE GLASS HARBOR {10,})(\d+)(\r\n|\r|\n)?$/;

let cachedBaseBytes: Uint8Array | null = null;
let cachedBaseText: string | null = null;
let cachedExpandedText: string | null = null;
const cachedParsedBySize = new Map<CorpusSize, ParsedSeededMole>();

function resolveFixturePath(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(here, '..', '..', 'assets', 'fixtures', 'seeded-mole.txt'),
    path.resolve(process.cwd(), 'src', 'assets', 'fixtures', 'seeded-mole.txt'),
    path.resolve(
      process.cwd(),
      'public',
      'assets',
      'aistudio',
      'Paste_December_08__2026_-_12_58PM_692771a7'
    ),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error(
    'Unable to locate seeded-mole fixture (expected src/assets/fixtures/seeded-mole.txt).'
  );
}

const ROMAN_VALUES: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
};

function parseSimpleRoman(token: string): number | null {
  if (!/^[IVXL]+$/.test(token)) return null;
  let total = 0;
  for (let i = 0; i < token.length; i++) {
    const cur = ROMAN_VALUES[token[i]];
    const next = i + 1 < token.length ? ROMAN_VALUES[token[i + 1]] : 0;
    total += cur < next ? -cur : cur;
  }
  return total;
}

function matchChapterOpener(line: string, expectedChapterNum: number): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  // Format 0: "chapter 1 - the salt ledger"
  if (new RegExp(`^chapter\\s+${expectedChapterNum}\\s+-\\s+`, 'i').test(trimmed)) return true;
  // Format 1: "                    CHAPTER II"
  const romanMatch = /^CHAPTER\s+([IVXL]+)$/.exec(trimmed);
  if (romanMatch && parseSimpleRoman(romanMatch[1]) === expectedChapterNum) return true;
  // Format 2: "3. A Missing Clearance Flag"
  if (new RegExp(`^${expectedChapterNum}\\.\\s+\\S`).test(trimmed)) return true;
  // Format 3: "Chapter 4"
  if (new RegExp(`^Chapter\\s+${expectedChapterNum}$`).test(trimmed)) return true;
  // Format 4: "   5"
  if (trimmed === String(expectedChapterNum)) return true;
  // Format 5: "CHAPTER 6: VOUCHER FOUR-FOUR-NINE"
  if (new RegExp(`^CHAPTER\\s+${expectedChapterNum}:\\s+`, 'i').test(trimmed)) return true;
  return false;
}

function stripEol(token: string): string {
  return token.replace(/(?:\r\n|\r|\n)$/, '');
}

function splitLinesPreservingEol(text: string): string[] {
  const matches = text.match(/[^\r\n]*(?:\r\n|\r|\n|$)/g);
  if (!matches) return [];
  return matches.filter((t) => t.length > 0);
}

function trimBlankEdgeTokens(tokens: string[]): string[] {
  let start = 0;
  let end = tokens.length;
  while (start < end && stripEol(tokens[start]).trim() === '') start++;
  while (end > start && stripEol(tokens[end - 1]).trim() === '') end--;
  return tokens.slice(start, end);
}

/**
 * Deterministically expands the verbatim 30-chapter ~52.5k-word specimen to ~120k words
 * by keeping the exact title page, copyright block (bare CR), 30-chapter dot-leader TOC,
 * 3 inconsistent part dividers, 6 inconsistent chapter-heading formats, and ABOUT THE AUTHOR
 * back matter intact, while appending 4 rotated scenes (7 scenes total) inside each chapter.
 */
function buildExpandedSeededMoleText(baseText: string): string {
  const tokens = splitLinesPreservingEol(baseText);
  const tocEndIdx = tokens.findIndex((t) => /^PART\s+ONE:/i.test(stripEol(t).trim()));
  const searchStart = tocEndIdx >= 0 ? tocEndIdx : 0;

  const chStarts: Array<{ chapterNum: number; tokenIdx: number }> = [];
  let cursor = searchStart;
  for (let ch = 1; ch <= 30; ch++) {
    for (let i = cursor; i < tokens.length; i++) {
      if (matchChapterOpener(stripEol(tokens[i]), ch)) {
        chStarts.push({ chapterNum: ch, tokenIdx: i });
        cursor = i + 1;
        break;
      }
    }
  }

  const aboutIdx = tokens.findIndex(
    (t, i) => i >= cursor && stripEol(t).trim().toUpperCase() === 'ABOUT THE AUTHOR'
  );

  if (chStarts.length !== 30 || aboutIdx < 0) {
    return baseText;
  }

  interface ChapterLayout {
    chapterNum: number;
    prefixTokens: string[]; // chapter opener + blank lines before body
    bodyTokens: string[]; // original 3 scenes including their 2 scene breaks
    suffixTokens: string[]; // trailing blank lines + optional PART divider before next chapter
    scenes: string[][]; // individual trimmed scenes (each an array of EOL-preserving tokens)
  }

  const chapters: ChapterLayout[] = [];
  for (let idx = 0; idx < chStarts.length; idx++) {
    const { chapterNum, tokenIdx } = chStarts[idx];
    const nextStart = idx + 1 < chStarts.length ? chStarts[idx + 1].tokenIdx : aboutIdx;
    const slice = tokens.slice(tokenIdx, nextStart);

    const partPos = slice.findIndex((t) => PART_DIVIDER_RE.test(stripEol(t)));
    const contentEnd = partPos >= 0 ? partPos : slice.length;

    let bodyEnd = contentEnd;
    while (bodyEnd > 0 && stripEol(slice[bodyEnd - 1]).trim() === '') bodyEnd--;

    const mod = (chapterNum - 1) % 6;
    let bodyStart = mod === 1 || mod === 3 ? 2 : 1;
    while (bodyStart < bodyEnd && stripEol(slice[bodyStart]).trim() === '') bodyStart++;

    const prefixTokens = slice.slice(0, bodyStart);
    const bodyTokens = slice.slice(bodyStart, bodyEnd);
    const suffixTokens = slice.slice(bodyEnd);

    // Split bodyTokens into its 3 scenes along scene-break lines
    const scenes: string[][] = [];
    let currentScene: string[] = [];
    for (const tok of bodyTokens) {
      if (SCENE_BREAK_RE.test(stripEol(tok))) {
        const trimmed = trimBlankEdgeTokens(currentScene);
        if (trimmed.length > 0) scenes.push(trimmed);
        currentScene = [];
      } else {
        currentScene.push(tok);
      }
    }
    const lastTrimmed = trimBlankEdgeTokens(currentScene);
    if (lastTrimmed.length > 0) scenes.push(lastTrimmed);

    chapters.push({ chapterNum, prefixTokens, bodyTokens, suffixTokens, scenes });
  }

  const outTokens: string[] = [];
  // 1. Exact front matter (leading spaces, title block, bare-CR copyright, dot-leader TOC, PART ONE)
  outTokens.push(...tokens.slice(0, chStarts[0].tokenIdx));

  // 2. Each of the 30 chapters: original 3 scenes verbatim + 4 deterministically rotated scenes
  for (let cIdx = 0; cIdx < chapters.length; cIdx++) {
    const ch = chapters[cIdx];
    outTokens.push(...ch.prefixTokens);
    outTokens.push(...ch.bodyTokens);

    for (let extra = 0; extra < EXPANDED_EXTRA_SCENES_PER_CHAPTER; extra++) {
      // Rotate across other chapters & scene slots so adjacent scenes are distinct while staying 100% deterministic
      const donorChapterIdx = (cIdx + 1 + extra * 7) % chapters.length;
      const donorScenes = chapters[donorChapterIdx].scenes;
      const donorScene = donorScenes[(cIdx + extra) % donorScenes.length];
      const breakGlyph = SCENE_BREAK_VARIANTS[(cIdx + extra) % SCENE_BREAK_VARIANTS.length];

      outTokens.push('\r\n', `${breakGlyph}\r\n`, '\r\n', ...donorScene);
    }

    outTokens.push(...ch.suffixTokens);
  }

  // 3. Exact ABOUT THE AUTHOR back matter
  outTokens.push(...tokens.slice(aboutIdx));

  // Renumber hard-wrapped mid-paragraph running headers monotonically (2, 3, 4, ...)
  let runningPage = 2;
  const renumbered = outTokens.map((tok) => {
    const m = RUNNING_HEADER_RE.exec(tok);
    if (!m) return tok;
    const eol = m[3] ?? '';
    const line = `${m[1]}${runningPage}${eol}`;
    runningPage += 1;
    return line;
  });

  return renumbered.join('');
}

/**
 * Returns the exact verbatim bytes of the base seeded-mole fixture file (preserving CRLF, bare CR,
 * NBSP, soft hyphens, ZWSP, mojibake, running headers, and spacing defects byte-for-byte).
 */
export function getSeededMoleRawBytes(): Uint8Array {
  if (!cachedBaseBytes) {
    const buf = fs.readFileSync(resolveFixturePath());
    const copy = new Uint8Array(buf.byteLength);
    copy.set(buf);
    cachedBaseBytes = copy;
  }
  return cachedBaseBytes;
}

/**
 * Returns the seeded-mole manuscript UTF-8 string:
 * - `small` (default): exact verbatim ~52.5k-word fixture (322,560 bytes, byte-for-byte).
 * - `full`: deterministically expanded ~122k-word edition (7 scenes per chapter across all 30 chapters).
 */
export function getSeededMoleRawText(size: CorpusSize = 'small'): string {
  if (cachedBaseText === null) {
    cachedBaseText = Buffer.from(getSeededMoleRawBytes()).toString('utf8');
  }
  if (size === 'full') {
    if (cachedExpandedText === null) {
      cachedExpandedText = buildExpandedSeededMoleText(cachedBaseText);
    }
    return cachedExpandedText;
  }
  return cachedBaseText;
}

/**
 * Splits the seeded-mole text into individual lines on CRLF, bare CR, or LF,
 * preserving every internal blank line and all leading/trailing whitespace.
 */
export function getSeededMoleLines(size: CorpusSize = 'small'): string[] {
  const raw = getSeededMoleRawText(size);
  const lines = raw.split(/\r\n|\r|\n/);
  // Drop only the single trailing empty element after a final newline.
  if (lines.length > 0 && lines[lines.length - 1] === '' && /(\r\n|\r|\n)$/.test(raw)) {
    lines.pop();
  }
  return lines;
}

/**
 * Deterministically parses the seeded-mole specimen (verbatim `small` or ~120k `full`)
 * into ground-truth sections and Beuk-vocabulary expectedSections for manifest.json.
 */
export function parseSeededMole(size: CorpusSize = 'small'): ParsedSeededMole {
  const existing = cachedParsedBySize.get(size);
  if (existing) return existing;

  const rawText = getSeededMoleRawText(size);
  const lines = getSeededMoleLines(size);

  // Extract the 30 canonical chapter titles from the dot-leader TABLE OF CONTENTS block.
  const chapterTitles: string[] = [];
  for (const line of lines) {
    const m = /^Chapter\s+(\d+):\s+(.+?)\s+\.{3,}\s+\d+\s*$/.exec(line.trim());
    if (m) {
      chapterTitles.push(m[2].trim());
    }
  }

  // Locate body chapter boundaries after the TOC.
  const tocEndIdx = lines.findIndex((l) => /^PART\s+ONE:/i.test(l.trim()));
  const searchStart = tocEndIdx >= 0 ? tocEndIdx : 0;

  const chapterStartIndices: Array<{ chapterNum: number; lineIdx: number }> = [];
  let cursor = searchStart;
  for (let ch = 1; ch <= chapterTitles.length; ch++) {
    for (let i = cursor; i < lines.length; i++) {
      if (matchChapterOpener(lines[i], ch)) {
        chapterStartIndices.push({ chapterNum: ch, lineIdx: i });
        cursor = i + 1;
        break;
      }
    }
  }

  const aboutIdx = lines.findIndex(
    (l, i) => i >= cursor && l.trim().toUpperCase() === 'ABOUT THE AUTHOR'
  );

  const buildSlice = (
    id: string,
    kind: 'frontmatter' | 'chapter' | 'appendix',
    numberLabel: string,
    title: string,
    heading: string,
    sliceLines: string[]
  ): SeededMoleSectionSlice => {
    const paragraphs: string[] = [];
    const sceneBreaks: Array<{ blockIndex: number; glyph: string }> = [];
    sliceLines.forEach((rawLine, idx) => {
      const norm = rawLine.normalize('NFC').trim();
      if (!norm) return;
      if (SCENE_BREAK_RE.test(rawLine)) {
        sceneBreaks.push({ blockIndex: idx, glyph: norm });
        return;
      }
      paragraphs.push(norm);
    });
    return { id, kind, numberLabel, title, heading, paragraphs, sceneBreaks };
  };

  const sections: SeededMoleSectionSlice[] = [];
  const firstChapterLine = chapterStartIndices[0]?.lineIdx ?? lines.length;
  sections.push(
    buildSlice(
      'frontmatter-01',
      'frontmatter',
      'Front Matter',
      SEEDED_MOLE_META.title,
      SEEDED_MOLE_META.title,
      lines.slice(0, firstChapterLine)
    )
  );

  for (let idx = 0; idx < chapterStartIndices.length; idx++) {
    const { chapterNum, lineIdx } = chapterStartIndices[idx];
    const nextStart =
      idx + 1 < chapterStartIndices.length
        ? chapterStartIndices[idx + 1].lineIdx
        : aboutIdx >= 0
        ? aboutIdx
        : lines.length;
    const chTitle = chapterTitles[chapterNum - 1] ?? `Chapter ${chapterNum}`;
    const padded = String(chapterNum).padStart(2, '0');
    sections.push(
      buildSlice(
        `chapter-${padded}`,
        'chapter',
        `Chapter ${chapterNum}`,
        chTitle,
        `Chapter ${chapterNum}: ${chTitle}`,
        lines.slice(lineIdx, nextStart)
      )
    );
  }

  if (aboutIdx >= 0) {
    sections.push(
      buildSlice(
        'backmatter-about-the-author',
        'appendix',
        'Back Matter',
        'ABOUT THE AUTHOR',
        'ABOUT THE AUTHOR',
        lines.slice(aboutIdx)
      )
    );
  }

  const expectedSections: ExpectedSection[] = [
    { kind: 'front', type: 'titlepage', title: SEEDED_MOLE_META.title },
    { kind: 'front', type: 'toc', title: 'TABLE OF CONTENTS' },
    ...chapterTitles.map((title) => ({
      kind: 'body' as const,
      type: 'chapter' as const,
      title,
    })),
    ...(aboutIdx >= 0
      ? [{ kind: 'back' as const, type: 'unknown' as const, title: 'ABOUT THE AUTHOR' }]
      : []),
  ];

  const parsed: ParsedSeededMole = {
    size,
    rawText,
    lines,
    chapterTitles,
    expectedSections,
    sections,
  };
  cachedParsedBySize.set(size, parsed);
  return parsed;
}
