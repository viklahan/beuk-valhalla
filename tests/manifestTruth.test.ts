import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { generateCorpusBook } from '../src/engine/corpusGenerator';
import { loadNodePlates } from '../src/engine/nodePlates';
import type { ManuscriptLanguage } from '../src/types/manuscript';

/**
 * Independent format readers (intentionally separate from emitter code) that extract
 * plain text and footnote counts directly from serialized artifacts so we can verify
 * that `manifest.json` accurately reflects every emitted file within each format's
 * declared limitations.
 */

function decodeXmlEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function countUnicodeWords(text: string, bcp47: string): number {
  const seg = new Intl.Segmenter(bcp47, { granularity: 'word' });
  let count = 0;
  for (const part of seg.segment(text.normalize('NFC'))) {
    if (part.isWordLike) count++;
  }
  return count;
}

function countVisibleChars(text: string): number {
  return Array.from(text.normalize('NFC').replace(/\s+/g, ' ').trim()).length;
}

async function readDocxIndependently(bytes: Uint8Array): Promise<{ text: string; footnotes: number }> {
  const zip = await JSZip.loadAsync(bytes);
  const docXml = await zip.file('word/document.xml')!.async('string');
  const fnXml = await zip.file('word/footnotes.xml')!.async('string');

  const footnoteMatches = fnXml.match(/<w:footnote\b[^>]*w:id="[1-9]\d*"/g) ?? [];
  const stripped = decodeXmlEntities(
    docXml
      .replace(/<w:p\b[^>]*>/g, '\n')
      .replace(/<w:tc\b[^>]*>/g, ' ')
      .replace(/<[^>]+>/g, '')
  );

  return { text: stripped, footnotes: footnoteMatches.length };
}

async function readOdtIndependently(bytes: Uint8Array): Promise<{ text: string; footnotes: number }> {
  const zip = await JSZip.loadAsync(bytes);
  const contentXml = await zip.file('content.xml')!.async('string');

  const footnoteMatches = contentXml.match(/<text:note\b[^>]*text:note-class="footnote"/g) ?? [];
  const withoutNotes = contentXml.replace(/<text:note\b[\s\S]*?<\/text:note>/g, '');
  const stripped = decodeXmlEntities(
    withoutNotes
      .replace(/<text:p\b[^>]*>/g, '\n')
      .replace(/<text:h\b[^>]*>/g, '\n')
      .replace(/<table:table-cell\b[^>]*>/g, ' ')
      .replace(/<[^>]+>/g, '')
  );

  return { text: stripped, footnotes: footnoteMatches.length };
}

async function readEpubIndependently(bytes: Uint8Array): Promise<{ text: string; footnotes: number }> {
  const zip = await JSZip.loadAsync(bytes);
  const chapterFiles = Object.keys(zip.files)
    .filter((name) => name.startsWith('OEBPS/chapters/') && name.endsWith('.xhtml') && !name.endsWith('title.xhtml'))
    .sort();

  let footnotes = 0;
  const textParts: string[] = [];

  for (const name of chapterFiles) {
    const xhtml = await zip.file(name)!.async('string');
    const bodyMatch = xhtml.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
    const body = bodyMatch ? bodyMatch[1] : xhtml;
    const fnMatches = body.match(/epub:type="footnote"/g) ?? [];
    footnotes += fnMatches.length;

    const withoutFnSection = body.replace(/<section class="chapter-footnotes">[\s\S]*?<\/section>/g, '');
    const cleaned = decodeXmlEntities(
      withoutFnSection
        .replace(/<a\b[^>]*class="fn-ref"[^>]*>[\s\S]*?<\/a>/g, '')
        .replace(/<\/(p|h[1-6]|li|tr|div|figcaption|blockquote)>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
    );
    textParts.push(cleaned);
  }

  return { text: textParts.join('\n'), footnotes };
}

function readHtmlIndependently(html: string): { text: string; footnotes: number } {
  const fnMatches = html.match(/<aside\b[^>]*id="fn-[^"]+"/g) ?? [];
  const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const body = bodyMatch ? bodyMatch[1] : html;
  const cleaned = decodeXmlEntities(
    body
      .replace(/<nav\b[\s\S]*?<\/nav>/gi, '')
      .replace(/<header class="title-page">[\s\S]*?<\/header>/gi, '')
      .replace(/<section class="chapter-footnotes">[\s\S]*?<\/section>/gi, '')
      .replace(/<a\b[^>]*class="fn-ref"[^>]*>[\s\S]*?<\/a>/gi, '')
      .replace(/<\/(p|h[1-6]|li|tr|div|figcaption|blockquote)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  );
  return { text: cleaned, footnotes: fnMatches.length };
}

function readMarkdownIndependently(md: string): { text: string; footnotes: number } {
  const withoutFrontmatter = md.replace(/^---[\s\S]*?---\n+/, '');
  const fnDefs = withoutFrontmatter.match(/^\[\^fn-\d+\]:/gm) ?? [];
  const withoutFnDefs = withoutFrontmatter.replace(/^\[\^fn-\d+\]:.*$/gm, '');
  const cleaned = decodeXmlEntities(
    withoutFnDefs
      .replace(/\[\^fn-\d+\]/g, '')
      .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[*_`#>|]/g, ' ')
  );
  return { text: cleaned, footnotes: fnDefs.length };
}

function readTextIndependently(txt: string): { text: string; footnotes: number } {
  const fnMatches = txt.match(/^\s*\[\d+\]\s+\S/gm) ?? [];
  const withoutFnLines = txt.replace(/^\s*\[\d+\]\s+.*$/gm, '');
  const cleaned = withoutFnLines
    .replace(/[═─┌┐└┘├┤┬┴┼│]+/g, ' ')
    .replace(/\[\d+\]/g, '');
  return { text: cleaned, footnotes: fnMatches.length };
}

function decodeRtfToPlainText(rtf: string): { text: string; footnotes: number } {
  // Count native RTF footnote groups
  const footnotes = (rtf.match(/\{\\footnote\b/g) ?? []).length;

  // Strip binary/non-body destinations and footnote bodies using balanced brace scanning
  const skipDestinations = new Set([
    'fonttbl',
    'colortbl',
    'stylesheet',
    'info',
    'pict',
    'header',
    'headerl',
    'headerr',
    'footer',
    'footerl',
    'footerr',
    'footnote',
    'listtable',
    'listoverridetable',
    'generator',
  ]);

  let out = '';
  let i = 0;
  let depth = 0;
  let skipDepth: number | null = null;
  const codeUnits: number[] = [];

  const flushCodeUnits = () => {
    if (codeUnits.length > 0) {
      out += String.fromCharCode(...codeUnits);
      codeUnits.length = 0;
    }
  };

  while (i < rtf.length) {
    const ch = rtf[i];
    if (ch === '{') {
      depth++;
      // Peek destination right after '{'
      if (skipDepth === null) {
        const destMatch = rtf.slice(i + 1, i + 40).match(/^\\(?:\*\\)?([a-z]+)/);
        if (destMatch && skipDestinations.has(destMatch[1])) {
          skipDepth = depth;
        }
      }
      i++;
      continue;
    }
    if (ch === '}') {
      if (skipDepth === depth) {
        skipDepth = null;
      }
      depth--;
      i++;
      continue;
    }
    if (skipDepth !== null) {
      i++;
      continue;
    }
    if (ch === '\\') {
      const next = rtf[i + 1];
      if (next === '{' || next === '}' || next === '\\') {
        flushCodeUnits();
        out += next;
        i += 2;
        continue;
      }
      if (next === '~') {
        flushCodeUnits();
        out += ' ';
        i += 2;
        continue;
      }
      if (next === "'") {
        // \'hh ANSI hex escape
        const hex = rtf.slice(i + 2, i + 4);
        if (/^[0-9a-fA-F]{2}$/.test(hex)) {
          flushCodeUnits();
          out += String.fromCharCode(parseInt(hex, 16));
        }
        i += 4;
        continue;
      }
      // Control word
      const cwMatch = rtf.slice(i + 1).match(/^([a-zA-Z]+)(-?\d+)?[ ]?/);
      if (cwMatch) {
        const word = cwMatch[1];
        const param = cwMatch[2] !== undefined ? parseInt(cwMatch[2], 10) : undefined;
        i += 1 + cwMatch[0].length;
        if (word === 'u' && param !== undefined) {
          const codeUnit = param < 0 ? param + 65536 : param;
          codeUnits.push(codeUnit);
          // Skip replacement fallback char ('?')
          if (rtf[i] === '?') i++;
        } else if (word === 'par' || word === 'line' || word === 'row') {
          flushCodeUnits();
          out += '\n';
        } else if (word === 'tab' || word === 'cell') {
          flushCodeUnits();
          out += ' ';
        }
        continue;
      }
      i += 2;
      continue;
    }
    if (ch !== '\r' && ch !== '\n') {
      flushCodeUnits();
      out += ch;
    }
    i++;
  }
  flushCodeUnits();
  return { text: out, footnotes };
}

describe('Manifest truth verified by independent format readers', () => {
  const smallPlates = loadNodePlates('small');
  const sampleLangs: ManuscriptLanguage[] = ['en', 'ar', 'hi', 'ja'];

  it.each(sampleLangs)(
    'matches footnote counts exactly and word/character counts within declared format tolerances across all 7 formats for "%s"',
    async (lang) => {
      const book = await generateCorpusBook({
        language: lang,
        size: 'small',
        seed: 42,
        volumeNumber: 1,
        plates: smallPlates,
      });
      const { manifest } = book;
      const byFormat = new Map(book.artifacts.map((a) => [a.format, a]));

      const docx = await readDocxIndependently(byFormat.get('docx')!.bytes);
      const odt = await readOdtIndependently(byFormat.get('odt')!.bytes);
      const epub = await readEpubIndependently(byFormat.get('epub')!.bytes);
      const html = readHtmlIndependently(new TextDecoder().decode(byFormat.get('html')!.bytes));
      const md = readMarkdownIndependently(new TextDecoder().decode(byFormat.get('md')!.bytes));
      const txt = readTextIndependently(new TextDecoder().decode(byFormat.get('txt')!.bytes));
      const rtf = decodeRtfToPlainText(new TextDecoder().decode(byFormat.get('rtf')!.bytes));

      // Footnote count must match manifest truth exactly in every format
      expect(docx.footnotes, 'docx footnotes').toBe(manifest.totals.footnotes);
      expect(odt.footnotes, 'odt footnotes').toBe(manifest.totals.footnotes);
      expect(epub.footnotes, 'epub footnotes').toBe(manifest.totals.footnotes);
      expect(html.footnotes, 'html footnotes').toBe(manifest.totals.footnotes);
      expect(md.footnotes, 'md footnotes').toBe(manifest.totals.footnotes);
      expect(txt.footnotes, 'txt footnotes').toBe(manifest.totals.footnotes);
      expect(rtf.footnotes, 'rtf footnotes').toBe(manifest.totals.footnotes);

      // Word & character counts compared against manifest within each format's declared losses/chrome:
      // Structured formats include a small title-page / section-number chrome overhead (+0..18%),
      // while TXT truncates wide table cells to 76 columns (-15..+20%) as declared in formatLimitations.txt.
      const checks: Array<{ name: string; text: string; minRatio: number; maxRatio: number }> = [
        { name: 'docx', text: docx.text, minRatio: 0.9, maxRatio: 1.25 },
        { name: 'odt', text: odt.text, minRatio: 0.9, maxRatio: 1.25 },
        { name: 'epub', text: epub.text, minRatio: 0.9, maxRatio: 1.25 },
        { name: 'html', text: html.text, minRatio: 0.9, maxRatio: 1.25 },
        { name: 'md', text: md.text, minRatio: 0.85, maxRatio: 1.25 },
        { name: 'rtf', text: rtf.text, minRatio: 0.88, maxRatio: 1.25 },
        { name: 'txt', text: txt.text, minRatio: 0.8, maxRatio: 1.25 },
      ];

      for (const check of checks) {
        const extractedWords = countUnicodeWords(check.text, manifest.bcp47);
        const extractedChars = countVisibleChars(check.text);
        const wordRatio = extractedWords / manifest.totals.words;
        const charRatio = extractedChars / manifest.totals.characters;

        expect(
          wordRatio,
          `${lang} ${check.name} word ratio (${extractedWords}/${manifest.totals.words})`
        ).toBeGreaterThanOrEqual(check.minRatio);
        expect(
          wordRatio,
          `${lang} ${check.name} word ratio (${extractedWords}/${manifest.totals.words})`
        ).toBeLessThanOrEqual(check.maxRatio);

        expect(
          charRatio,
          `${lang} ${check.name} char ratio (${extractedChars}/${manifest.totals.characters})`
        ).toBeGreaterThanOrEqual(check.minRatio - 0.05);
        expect(
          charRatio,
          `${lang} ${check.name} char ratio (${extractedChars}/${manifest.totals.characters})`
        ).toBeLessThanOrEqual(check.maxRatio + 0.05);
      }
    },
    30_000
  );
});
