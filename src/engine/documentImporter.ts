import JSZip from 'jszip';
import {
  ChapterSection,
  ContentBlock,
  ManuscriptDocument,
  StressTestConfig,
} from '../types/manuscript';
import { getLanguageOption } from './languagePacks';

export type ImportedFormat = 'md' | 'txt' | 'docx' | 'html' | 'rtf';

export interface ImportedDocumentMeta {
  fileName: string;
  format: ImportedFormat;
  fileSizeBytes: number;
  importedAtIso: string;
  detectedChapters: number;
  detectedScenes: number;
  wordCount: number;
}

export interface ImportedManuscriptResult {
  document: ManuscriptDocument;
  meta: ImportedDocumentMeta;
}

const MAX_IMPORT_BYTES = 25 * 1024 * 1024; // 25 MB file size limit
const MAX_UNCOMPRESSED_DOCX_XML_CHARS = 30 * 1024 * 1024; // Guard against zip bombs

interface ParsedRawBlock {
  kind: 'chapter' | 'subheading' | 'paragraph' | 'blockquote' | 'ornament';
  text: string;
}

function toRoman(num: number): string {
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

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function stripMarkdownInline(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/~~([^~]+)~~/g, '$1')
    .trim();
}

function decodeXmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const cp = Number.parseInt(hex, 16);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const cp = Number.parseInt(dec, 10);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
    });
}

function isLikelyChapterHeading(line: string): boolean {
  const t = line.trim();
  if (!t || t.length > 110) return false;
  return (
    /^(chapter|chap\.?|part|book|act|prologue|epilogue|interlude|appendix)\b/i.test(t) ||
    /^[IVXLCDM]{1,6}\s*[.:–—-]\s+\S+/.test(t)
  );
}

function isSceneBreakLine(line: string): boolean {
  const t = line.trim();
  return /^(\*\s*\*\s*\*+|-{3,}|_{3,}|~{3,}|#{3,}|§\s*§|✦\s*✦)$/.test(t);
}

/**
 * Detect supported format from filename extension.
 */
export function detectImportFormat(fileName: string): ImportedFormat | null {
  const lower = fileName.trim().toLowerCase();
  if (lower.endsWith('.md') || lower.endsWith('.markdown')) return 'md';
  if (lower.endsWith('.txt')) return 'txt';
  if (lower.endsWith('.docx')) return 'docx';
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html';
  if (lower.endsWith('.rtf')) return 'rtf';
  return null;
}

/**
 * Parse Markdown text into raw structural blocks.
 */
export function parseMarkdownBlocks(rawText: string): { title?: string; blocks: ParsedRawBlock[] } {
  const lines = rawText.replace(/\r\n?/g, '\n').split('\n');
  const blocks: ParsedRawBlock[] = [];
  let docTitle: string | undefined;
  let paragraphBuf: string[] = [];
  let quoteBuf: string[] = [];
  let inCodeFence = false;

  const flushParagraph = () => {
    if (paragraphBuf.length > 0) {
      const joined = stripMarkdownInline(paragraphBuf.join(' ').replace(/\s+/g, ' ').trim());
      if (joined) blocks.push({ kind: 'paragraph', text: joined });
      paragraphBuf = [];
    }
  };

  const flushQuote = () => {
    if (quoteBuf.length > 0) {
      const joined = stripMarkdownInline(quoteBuf.join(' ').replace(/\s+/g, ' ').trim());
      if (joined) blocks.push({ kind: 'blockquote', text: joined });
      quoteBuf = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (/^```/.test(trimmed)) {
      inCodeFence = !inCodeFence;
      flushParagraph();
      flushQuote();
      continue;
    }
    if (inCodeFence) {
      paragraphBuf.push(trimmed);
      continue;
    }

    if (!trimmed) {
      flushParagraph();
      flushQuote();
      continue;
    }

    if (isSceneBreakLine(trimmed)) {
      flushParagraph();
      flushQuote();
      blocks.push({ kind: 'ornament', text: '✦' });
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushQuote();
      const level = headingMatch[1].length;
      const headingText = stripMarkdownInline(headingMatch[2].replace(/\s+#+$/, ''));
      if (level === 1 && !docTitle && blocks.length === 0 && !isLikelyChapterHeading(headingText)) {
        docTitle = headingText;
      } else if (level <= 2) {
        blocks.push({ kind: 'chapter', text: headingText });
      } else {
        blocks.push({ kind: 'subheading', text: headingText });
      }
      continue;
    }

    if (trimmed.startsWith('>')) {
      flushParagraph();
      quoteBuf.push(trimmed.replace(/^>+\s?/, ''));
      continue;
    }

    flushQuote();
    const cleanedBullet = trimmed.replace(/^[-*+]\s+/, '').replace(/^\d+[.)]\s+/, '');
    paragraphBuf.push(cleanedBullet);
  }

  flushParagraph();
  flushQuote();

  return { title: docTitle, blocks };
}

/**
 * Parse plain text into chapters, scene breaks, and paragraphs.
 */
export function parsePlainTextBlocks(rawText: string): { title?: string; blocks: ParsedRawBlock[] } {
  const normalized = rawText.replace(/\r\n?/g, '\n');
  const rawChunks = normalized.split(/\n{2,}/);
  const blocks: ParsedRawBlock[] = [];
  let docTitle: string | undefined;

  for (let i = 0; i < rawChunks.length; i++) {
    const chunk = rawChunks[i].trim();
    if (!chunk) continue;

    const lines = chunk
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;

    if (lines.length === 1 && isSceneBreakLine(lines[0])) {
      blocks.push({ kind: 'ornament', text: '✦' });
      continue;
    }

    // Setext-style underlined heading (Title\n====)
    if (lines.length === 2 && /^[=-]{3,}$/.test(lines[1])) {
      if (i === 0 && !isLikelyChapterHeading(lines[0])) {
        docTitle = lines[0];
      } else {
        blocks.push({ kind: 'chapter', text: lines[0] });
      }
      continue;
    }

    if (lines.length === 1 && isLikelyChapterHeading(lines[0])) {
      blocks.push({ kind: 'chapter', text: lines[0] });
      continue;
    }

    // If first line in chunk is a chapter heading followed by body prose
    if (lines.length > 1 && isLikelyChapterHeading(lines[0])) {
      blocks.push({ kind: 'chapter', text: lines[0] });
      blocks.push({ kind: 'paragraph', text: lines.slice(1).join(' ').replace(/\s+/g, ' ') });
      continue;
    }

    // Short first-chunk title heuristic
    if (i === 0 && lines.length === 1 && lines[0].length <= 80 && !/[.!?]$/.test(lines[0])) {
      docTitle = lines[0];
      continue;
    }

    blocks.push({ kind: 'paragraph', text: lines.join(' ').replace(/\s+/g, ' ') });
  }

  return { title: docTitle, blocks };
}

/**
 * Safely parse HTML into structured text blocks without ever executing scripts or injecting raw HTML.
 */
export function parseHtmlBlocks(rawHtml: string): { title?: string; blocks: ParsedRawBlock[] } {
  // Remove dangerous or non-content tags before any DOM or fallback parsing
  const sanitized = rawHtml
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');

  const blocks: ParsedRawBlock[] = [];
  let docTitle: string | undefined;

  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const parsedDoc = parser.parseFromString(sanitized, 'text/html');
    const titleTagText = parsedDoc.title?.trim();
    if (titleTagText) docTitle = titleTagText;

    const root = parsedDoc.body || parsedDoc.documentElement;
    const selector = 'h1, h2, h3, h4, p, blockquote, li, hr';
    const elements = Array.from(root.querySelectorAll(selector));

    if (elements.length > 0) {
      for (const el of elements) {
        const tag = el.tagName.toLowerCase();
        if (tag === 'hr') {
          blocks.push({ kind: 'ornament', text: '✦' });
          continue;
        }
        const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!text) continue;

        if (tag === 'h1') {
          if (!docTitle && blocks.length === 0 && !isLikelyChapterHeading(text)) {
            docTitle = text;
          } else {
            blocks.push({ kind: 'chapter', text });
          }
        } else if (tag === 'h2') {
          blocks.push({ kind: 'chapter', text });
        } else if (tag === 'h3' || tag === 'h4') {
          blocks.push({ kind: 'subheading', text });
        } else if (tag === 'blockquote') {
          blocks.push({ kind: 'blockquote', text });
        } else {
          // Avoid duplicating <p> nested inside <blockquote>
          if (tag === 'p' && el.closest('blockquote')) continue;
          blocks.push({ kind: 'paragraph', text });
        }
      }
      return { title: docTitle, blocks };
    }

    const fallbackText = (root.textContent || '').trim();
    return parsePlainTextBlocks(fallbackText);
  }

  // Node / Vitest fallback without browser DOMParser
  const titleMatch = sanitized.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch) {
    docTitle = decodeXmlEntities(titleMatch[1].replace(/\s+/g, ' ').trim()) || undefined;
  }

  const tokenRegex = /<(h1|h2|h3|h4|p|blockquote|li|hr)\b[^>]*>([\s\S]*?)<\/\1>|<hr\b[^>]*\/?>/gi;
  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(sanitized)) !== null) {
    const tag = (match[1] || 'hr').toLowerCase();
    if (tag === 'hr') {
      blocks.push({ kind: 'ornament', text: '✦' });
      continue;
    }
    const inner = decodeXmlEntities((match[2] || '').replace(/<[^>]+>/g, ' '))
      .replace(/\s+/g, ' ')
      .trim();
    if (!inner) continue;

    if (tag === 'h1') {
      if (!docTitle && blocks.length === 0 && !isLikelyChapterHeading(inner)) {
        docTitle = inner;
      } else {
        blocks.push({ kind: 'chapter', text: inner });
      }
    } else if (tag === 'h2') {
      blocks.push({ kind: 'chapter', text: inner });
    } else if (tag === 'h3' || tag === 'h4') {
      blocks.push({ kind: 'subheading', text: inner });
    } else if (tag === 'blockquote') {
      blocks.push({ kind: 'blockquote', text: inner });
    } else {
      blocks.push({ kind: 'paragraph', text: inner });
    }
  }

  if (blocks.length > 0) {
    return { title: docTitle, blocks };
  }

  const stripped = decodeXmlEntities(sanitized.replace(/<[^>]+>/g, '\n'));
  return parsePlainTextBlocks(stripped);
}

/**
 * Decode RTF (Rich Text Format) into clean plain text and parse into blocks.
 */
export function parseRtfBlocks(rawRtf: string): { title?: string; blocks: ParsedRawBlock[] } {
  const skippedDestinations = new Set([
    'fonttbl',
    'colortbl',
    'stylesheet',
    'info',
    'pict',
    'object',
    'header',
    'footer',
    'headerl',
    'headerr',
    'footerl',
    'footerr',
    'listtable',
    'listoverridetable',
    'rsidtbl',
    'generator',
    'datastore',
    'themedata',
    'colorschememapping',
  ]);

  let out = '';
  let i = 0;
  const len = rawRtf.length;
  let skipDepth = 0;
  let depth = 0;
  let ucSkipCount = 1;

  while (i < len) {
    const ch = rawRtf[i];

    if (ch === '{') {
      depth += 1;
      if (skipDepth > 0) {
        i += 1;
        continue;
      }
      // Look ahead for ignorable group (\* or skipped destination)
      const lookahead = rawRtf.slice(i + 1, i + 40);
      if (lookahead.startsWith('\\*')) {
        skipDepth = depth;
      } else {
        const destMatch = lookahead.match(/^\\([a-z]+)/i);
        if (destMatch && skippedDestinations.has(destMatch[1].toLowerCase())) {
          skipDepth = depth;
        }
      }
      i += 1;
      continue;
    }

    if (ch === '}') {
      if (skipDepth === depth) {
        skipDepth = 0;
      }
      depth = Math.max(0, depth - 1);
      i += 1;
      continue;
    }

    if (skipDepth > 0) {
      i += 1;
      continue;
    }

    if (ch === '\\') {
      const next = rawRtf[i + 1];
      if (!next) break;

      if (next === '\\' || next === '{' || next === '}') {
        out += next;
        i += 2;
        continue;
      }
      if (next === '~') {
        out += ' ';
        i += 2;
        continue;
      }
      if (next === '-' || next === '_') {
        out += '-';
        i += 2;
        continue;
      }
      if (next === '\n' || next === '\r') {
        out += '\n\n';
        i += 2;
        continue;
      }
      if (next === "'") {
        const hex = rawRtf.slice(i + 2, i + 4);
        const code = Number.parseInt(hex, 16);
        if (Number.isFinite(code)) {
          out += String.fromCharCode(code);
        }
        i += 4;
        continue;
      }

      // Control word
      const ctrlMatch = rawRtf.slice(i + 1).match(/^([a-zA-Z]+)(-?\d+)?\s?/);
      if (ctrlMatch) {
        const word = ctrlMatch[1].toLowerCase();
        const param = ctrlMatch[2] ? Number.parseInt(ctrlMatch[2], 10) : undefined;
        i += 1 + ctrlMatch[0].length;

        if (word === 'par' || word === 'line') {
          out += '\n\n';
        } else if (word === 'tab') {
          out += ' ';
        } else if (word === 'emdash') {
          out += '—';
        } else if (word === 'endash') {
          out += '–';
        } else if (word === 'lquote') {
          out += '‘';
        } else if (word === 'rquote') {
          out += '’';
        } else if (word === 'ldblquote') {
          out += '“';
        } else if (word === 'rdblquote') {
          out += '”';
        } else if (word === 'uc' && typeof param === 'number') {
          ucSkipCount = Math.max(0, param);
        } else if (word === 'u' && typeof param === 'number') {
          const codePoint = param < 0 ? 65536 + param : param;
          out += String.fromCharCode(codePoint);
          // Skip fallback ANSI replacement chars
          let skipped = 0;
          while (skipped < ucSkipCount && i < len) {
            if (rawRtf[i] === '\\' && rawRtf[i + 1] === "'") {
              i += 4;
            } else {
              i += 1;
            }
            skipped += 1;
          }
        }
        continue;
      }

      i += 2;
      continue;
    }

    if (ch === '\r' || ch === '\n') {
      i += 1;
      continue;
    }

    out += ch;
    i += 1;
  }

  return parsePlainTextBlocks(out);
}

/**
 * Unpack a .docx OOXML archive locally via JSZip and extract paragraphs & headings safely.
 */
export async function parseDocxBlocks(
  buffer: ArrayBuffer | Uint8Array
): Promise<{ title?: string; blocks: ParsedRawBlock[] }> {
  const zip = await JSZip.loadAsync(buffer);
  const docXmlFile = zip.file('word/document.xml');
  if (!docXmlFile) {
    throw new Error('Invalid DOCX archive: missing word/document.xml.');
  }

  const xml = await docXmlFile.async('string');
  if (xml.length > MAX_UNCOMPRESSED_DOCX_XML_CHARS) {
    throw new Error('DOCX XML exceeds the safe 30 MB uncompressed limit.');
  }

  const blocks: ParsedRawBlock[] = [];
  let docTitle: string | undefined;

  const paragraphRegex = /<w:p\b[^>]*>([\s\S]*?)<\/w:p>/g;
  let pMatch: RegExpExecArray | null;

  while ((pMatch = paragraphRegex.exec(xml)) !== null) {
    const pInner = pMatch[1];
    const styleMatch = pInner.match(/<w:pStyle\b[^>]*w:val="([^"]+)"/i);
    const styleVal = (styleMatch?.[1] || '').toLowerCase();

    // Collect all <w:t> runs and <w:tab/> / <w:br/> inside this paragraph
    const textParts: string[] = [];
    const runRegex = /<w:t\b[^>]*>([\s\S]*?)<\/w:t>|<w:(tab|br)\b[^>]*\/>/g;
    let rMatch: RegExpExecArray | null;
    while ((rMatch = runRegex.exec(pInner)) !== null) {
      if (rMatch[1] !== undefined) {
        textParts.push(decodeXmlEntities(rMatch[1]));
      } else if (rMatch[2] === 'tab' || rMatch[2] === 'br') {
        textParts.push(' ');
      }
    }

    const text = textParts.join('').replace(/\s+/g, ' ').trim();
    if (!text) continue;

    if (isSceneBreakLine(text)) {
      blocks.push({ kind: 'ornament', text: '✦' });
      continue;
    }

    if (styleVal === 'title' && !docTitle && blocks.length === 0) {
      docTitle = text;
    } else if (
      styleVal === 'heading1' ||
      styleVal === 'heading 1' ||
      styleVal === 'chapter' ||
      styleVal === 'heading2' ||
      styleVal === 'heading 2'
    ) {
      blocks.push({ kind: 'chapter', text });
    } else if (
      styleVal.startsWith('heading') ||
      styleVal === 'subtitle' ||
      styleVal === 'scene'
    ) {
      blocks.push({ kind: 'subheading', text });
    } else if (styleVal.includes('quote')) {
      blocks.push({ kind: 'blockquote', text });
    } else if (isLikelyChapterHeading(text) && text.length <= 90) {
      blocks.push({ kind: 'chapter', text });
    } else {
      blocks.push({ kind: 'paragraph', text });
    }
  }

  return { title: docTitle, blocks };
}

function extractDatelineFromText(text: string): string {
  const iso = text.match(/\b(1[6-9]\d{2}|20\d{2})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])\b/);
  if (iso) return iso[0];
  const monthYear = text.match(
    /\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+(?:1[6-9]\d{2}|20\d{2})\b/i
  );
  if (monthYear) return monthYear[0];
  return 'Imported Draft';
}

function buildContentBlocksForChapter(
  chapterId: string,
  rawBlocks: ParsedRawBlock[],
  includeDropCaps: boolean
): { blocks: ContentBlock[]; paragraphCount: number; sceneCount: number } {
  const contentBlocks: ContentBlock[] = [];
  let paragraphCount = 0;
  let sceneCount = 0;
  let hasDropCap = false;
  let blockIdx = 0;

  for (const rb of rawBlocks) {
    blockIdx += 1;
    const blockId = `${chapterId}-blk-${blockIdx}`;

    if (rb.kind === 'subheading') {
      sceneCount += 1;
      contentBlocks.push({
        type: 'subheading',
        id: blockId,
        text: rb.text,
        level: 2,
      });
      continue;
    }

    if (rb.kind === 'ornament') {
      sceneCount += 1;
      contentBlocks.push({
        type: 'ornament',
        id: blockId,
        glyph: rb.text || '✦',
      });
      continue;
    }

    if (rb.kind === 'blockquote') {
      paragraphCount += 1;
      contentBlocks.push({
        type: 'blockquote',
        id: blockId,
        runs: [{ text: rb.text }],
      });
      continue;
    }

    // Paragraph (promote the first substantial paragraph to a dropcap-paragraph if enabled)
    paragraphCount += 1;
    if (!hasDropCap && includeDropCaps && rb.text.length >= 24) {
      hasDropCap = true;
      const words = rb.text.split(/\s+/);
      const leadWords = words.slice(0, Math.min(4, words.length)).join(' ');
      const rest = words.slice(Math.min(4, words.length)).join(' ');
      contentBlocks.push({
        type: 'dropcap-paragraph',
        id: blockId,
        leadIn: leadWords,
        runs: rest ? [{ text: ` ${rest}` }] : [{ text: '' }],
      });
    } else {
      contentBlocks.push({
        type: 'paragraph',
        id: blockId,
        runs: [{ text: rb.text }],
        indent: paragraphCount > 1,
      });
    }
  }

  return {
    blocks: contentBlocks,
    paragraphCount,
    sceneCount: Math.max(1, sceneCount + 1),
  };
}

/**
 * Convert parsed raw blocks into a full ManuscriptDocument AST compatible with
 * the Audit Agent, Preview Workspace, Timeline, Inspector, and Multi-Format Exporter.
 */
export function buildImportedManuscriptDocument(params: {
  fileName: string;
  format: ImportedFormat;
  fileSizeBytes: number;
  title?: string;
  rawBlocks: ParsedRawBlock[];
  baseConfig: StressTestConfig;
}): ImportedManuscriptResult {
  const { fileName, format, fileSizeBytes, title, rawBlocks, baseConfig } = params;

  const usableBlocks = rawBlocks.filter((b) => b.text.trim().length > 0 || b.kind === 'ornament');
  if (usableBlocks.length === 0) {
    throw new Error(`No readable manuscript text was found inside "${fileName}".`);
  }

  // Group into chapters whenever a 'chapter' block occurs
  const chapterBuckets: Array<{ title: string; blocks: ParsedRawBlock[] }> = [];
  let current: { title: string; blocks: ParsedRawBlock[] } | null = null;

  for (const rb of usableBlocks) {
    if (rb.kind === 'chapter') {
      if (current && current.blocks.length > 0) {
        chapterBuckets.push(current);
      }
      current = { title: rb.text, blocks: [] };
    } else {
      if (!current) {
        current = { title: title || 'Opening Section', blocks: [] };
      }
      current.blocks.push(rb);
    }
  }
  if (current && current.blocks.length > 0) {
    chapterBuckets.push(current);
  }

  // If no explicit chapters were found and the document is long, auto-segment into ~1,800-word sections
  // so chapter-level Flesch-Kincaid and Conflict Escalation charts still provide meaningful diagnostics.
  if (chapterBuckets.length === 1) {
    const single = chapterBuckets[0];
    const totalW = single.blocks.reduce((sum, b) => sum + countWords(b.text), 0);
    if (totalW >= 2400 && single.blocks.length >= 6) {
      const targetChunkWords = Math.max(900, Math.round(totalW / Math.min(8, Math.ceil(totalW / 1800))));
      const splitBuckets: Array<{ title: string; blocks: ParsedRawBlock[] }> = [];
      let acc: ParsedRawBlock[] = [];
      let accWords = 0;

      for (const blk of single.blocks) {
        acc.push(blk);
        accWords += countWords(blk.text);
        if (accWords >= targetChunkWords) {
          splitBuckets.push({
            title: `Section ${toRoman(splitBuckets.length + 1)}`,
            blocks: acc,
          });
          acc = [];
          accWords = 0;
        }
      }
      if (acc.length > 0) {
        splitBuckets.push({
          title: `Section ${toRoman(splitBuckets.length + 1)}`,
          blocks: acc,
        });
      }
      if (splitBuckets.length >= 2) {
        chapterBuckets.length = 0;
        chapterBuckets.push(...splitBuckets);
      }
    }
  }

  const baseName = fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  const docTitle = title?.trim() || baseName || 'Imported Manuscript';
  const langOption = getLanguageOption(baseConfig.language);

  const sections: ChapterSection[] = [];
  let totalWords = 0;
  let totalParagraphs = 0;
  let totalScenes = 0;

  chapterBuckets.forEach((bucket, idx) => {
    const chNum = idx + 1;
    const chId = `ch-${String(chNum).padStart(2, '0')}`;
    const roman = toRoman(chNum);
    const cleanTitle =
      bucket.title
        .replace(/^(?:chapter|chap\.?)\s+(?:\d+|[IVXLCDM]+)\s*[:–—.-]?\s*/i, '')
        .trim() || bucket.title;

    const { blocks, paragraphCount, sceneCount } = buildContentBlocksForChapter(
      chId,
      bucket.blocks,
      baseConfig.includeDropCaps
    );

    const chapterPlain = bucket.blocks.map((b) => b.text).join(' ');
    const wc = countWords(chapterPlain);
    totalWords += wc;
    totalParagraphs += paragraphCount;
    totalScenes += sceneCount;

    sections.push({
      id: chId,
      kind: 'chapter',
      numberLabel: `Chapter ${roman}`,
      title: cleanTitle,
      runningHeader: `Chapter ${roman} · ${cleanTitle}`,
      dateline: extractDatelineFromText(chapterPlain.slice(0, 600)),
      location: fileName,
      wordCount: wc,
      footnoteCount: 0,
      tableCount: 0,
      equationCount: 0,
      figureCount: 0,
      crossRefCount: 0,
      hasNestedTable: false,
      hasDeepBullets: false,
      hasUnicodeEdgeCases: false,
      plateIds: [],
      blocks,
    });
  });

  if (totalWords === 0) {
    throw new Error(`No words could be extracted from "${fileName}".`);
  }

  const document: ManuscriptDocument = {
    metadata: {
      title: docTitle,
      subtitle: `Imported ${format.toUpperCase()} Manuscript (${sections.length} ${
        sections.length === 1 ? 'chapter' : 'chapters'
      })`,
      series: docTitle,
      volumeNumber: baseConfig.volumeNumber,
      volumeRoman:
        baseConfig.volumeNumber === 1 ? 'I' : baseConfig.volumeNumber === 2 ? 'II' : 'III',
      author: 'Imported Author Draft',
      imprint: 'Beuk - Valhalla Local Audit Studio',
      isbn: 'IMPORTED-LOCAL-DRAFT',
      edition: `Local Import (${fileName})`,
      language: langOption.nativeLabel,
      languageCode: baseConfig.language,
      direction: langOption.direction,
      publishedDate: new Date().toISOString().slice(0, 10),
      isImported: true,
      sourceFileName: fileName,
      sourceFormat: format,
    },
    config: {
      ...baseConfig,
      targetWordCount: totalWords,
    },
    sections,
    footnotes: [],
    footnoteMap: {},
    plates: [],
    plateMap: {},
    anchorSectionMap: {},
    stats: {
      totalWords,
      totalChapters: sections.length,
      totalSections: sections.length,
      totalParagraphs,
      totalFootnotes: 0,
      totalTables: 0,
      nestedTableCount: 0,
      totalListItems: 0,
      maxBulletDepth: 0,
      totalPlates: 0,
      totalFigures: 0,
      totalPlateBytes: 0,
      totalEquations: 0,
      totalCrossRefs: 0,
      totalBibliographyEntries: 0,
      totalIndexEntries: 0,
      unicodeSpecimenCount: 0,
      fieldReportCount: 0,
      letterCount: 0,
    },
  };

  return {
    document,
    meta: {
      fileName,
      format,
      fileSizeBytes,
      importedAtIso: new Date().toISOString(),
      detectedChapters: sections.length,
      detectedScenes: totalScenes,
      wordCount: totalWords,
    },
  };
}

/**
 * Import a local manuscript File object 100% offline in the browser.
 */
export async function importManuscriptFile(
  file: File,
  baseConfig: StressTestConfig
): Promise<ImportedManuscriptResult> {
  if (file.size === 0) {
    throw new Error(`"${file.name}" is empty.`);
  }
  if (file.size > MAX_IMPORT_BYTES) {
    throw new Error(
      `"${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)} MB. Maximum supported local import size is 25 MB.`
    );
  }

  const format = detectImportFormat(file.name);
  if (!format) {
    throw new Error(
      `Unsupported file format for "${file.name}". Supported manuscript formats: .md, .docx, .txt, .html, and .rtf.`
    );
  }

  let parsed: { title?: string; blocks: ParsedRawBlock[] };
  if (format === 'docx') {
    const buffer = await file.arrayBuffer();
    parsed = await parseDocxBlocks(buffer);
  } else {
    const rawText = await file.text();
    if (format === 'md') {
      parsed = parseMarkdownBlocks(rawText);
    } else if (format === 'html') {
      parsed = parseHtmlBlocks(rawText);
    } else if (format === 'rtf') {
      parsed = parseRtfBlocks(rawText);
    } else {
      parsed = parsePlainTextBlocks(rawText);
    }
  }

  return buildImportedManuscriptDocument({
    fileName: file.name,
    format,
    fileSizeBytes: file.size,
    title: parsed.title,
    rawBlocks: parsed.blocks,
    baseConfig,
  });
}

/**
 * Import a local CANON.md or .txt lore file 100% offline.
 */
export async function importCanonFile(file: File): Promise<string> {
  if (file.size === 0) {
    throw new Error(`"${file.name}" is empty.`);
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error(`"${file.name}" exceeds the 5 MB limit for CANON.md lore files.`);
  }
  const lower = file.name.trim().toLowerCase();
  if (!lower.endsWith('.md') && !lower.endsWith('.markdown') && !lower.endsWith('.txt')) {
    throw new Error(`Unsupported canon file "${file.name}". Please select a .md or .txt file.`);
  }
  const text = await file.text();
  if (!text.trim()) {
    throw new Error(`"${file.name}" does not contain any text.`);
  }
  return text;
}
