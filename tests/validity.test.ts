import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { generateCorpusBook } from '../src/engine/corpusGenerator';
import { FIXED_TIMESTAMP_ISO } from '../src/engine/determinism';
import { loadNodePlates } from '../src/engine/nodePlates';
import type { ManuscriptLanguage } from '../src/types/manuscript';

function readFirstLocalZipEntryHeader(zipBytes: Uint8Array): {
  filename: string;
  compressionMethod: number;
} {
  // Local file header signature: 0x04034b50
  const view = new DataView(zipBytes.buffer, zipBytes.byteOffset, zipBytes.byteLength);
  expect(view.getUint32(0, true)).toBe(0x04034b50);
  const compressionMethod = view.getUint16(8, true);
  const nameLength = view.getUint16(26, true);
  const nameBytes = zipBytes.slice(30, 30 + nameLength);
  return {
    filename: new TextDecoder().decode(nameBytes),
    compressionMethod,
  };
}

function checkBalancedRtfGroups(rtf: string): { balanced: boolean; minDepth: number; finalDepth: number } {
  let depth = 0;
  let minDepth = 0;
  for (let i = 0; i < rtf.length; i++) {
    const ch = rtf[i];
    if (ch === '\\') {
      // Skip escaped character ('\{', '\}', '\\', etc.)
      i++;
      continue;
    }
    if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth < minDepth) minDepth = depth;
    }
  }
  return { balanced: depth === 0 && minDepth === 0, minDepth, finalDepth: depth };
}

function checkHtmlStructure(html: string): void {
  expect(html.startsWith('<!DOCTYPE html>') || html.startsWith('<!doctype html>')).toBe(true);
  expect(html).toMatch(/<html\b[^>]*lang="[^"]+"[^>]*dir="(ltr|rtl)"/);
  expect(html).toContain('<head>');
  expect(html).toContain('</head>');
  expect(html).toContain('<body>');
  expect(html).toContain('</body>');
  expect(html.trim().endsWith('</html>')).toBe(true);
  // Verify balanced <section> and <table> tags
  const openSections = (html.match(/<section\b/g) ?? []).length;
  const closeSections = (html.match(/<\/section>/g) ?? []).length;
  expect(openSections).toBeGreaterThan(0);
  expect(openSections).toBe(closeSections);

  const openTables = (html.match(/<table\b/g) ?? []).length;
  const closeTables = (html.match(/<\/table>/g) ?? []).length;
  expect(openTables).toBeGreaterThan(0);
  expect(openTables).toBe(closeTables);
}

describe('Format validity for DOCX, ODT, EPUB, HTML, and RTF', () => {
  const smallPlates = loadNodePlates('small');
  const sampleLangs: ManuscriptLanguage[] = ['en', 'ar', 'hi', 'ja'];

  it.each(sampleLangs)(
    'emits structurally valid DOCX, ODT, EPUB, HTML, and RTF artifacts for "%s"',
    async (lang) => {
      const book = await generateCorpusBook({
        language: lang,
        size: 'small',
        seed: 42,
        volumeNumber: 1,
        plates: smallPlates,
      });
      const byFormat = new Map(book.artifacts.map((a) => [a.format, a]));

      // 1. DOCX ZIP validity & required OOXML parts
      const docxBytes = byFormat.get('docx')!.bytes;
      const docxZip = await JSZip.loadAsync(docxBytes);
      for (const requiredPart of [
        '[Content_Types].xml',
        '_rels/.rels',
        'docProps/core.xml',
        'word/document.xml',
        'word/styles.xml',
        'word/footnotes.xml',
        'word/numbering.xml',
        'word/_rels/document.xml.rels',
      ]) {
        expect(docxZip.file(requiredPart), `DOCX missing ${requiredPart}`).not.toBeNull();
      }
      const docxCore = await docxZip.file('docProps/core.xml')!.async('string');
      expect(docxCore).toContain(FIXED_TIMESTAMP_ISO);

      // 2. ODT ZIP validity, uncompressed mimetype first, and required ODF parts
      const odtBytes = byFormat.get('odt')!.bytes;
      const odtFirst = readFirstLocalZipEntryHeader(odtBytes);
      expect(odtFirst.filename).toBe('mimetype');
      expect(odtFirst.compressionMethod).toBe(0); // STORE (uncompressed)
      const odtZip = await JSZip.loadAsync(odtBytes);
      expect((await odtZip.file('mimetype')!.async('string')).trim()).toBe(
        'application/vnd.oasis.opendocument.text'
      );
      for (const requiredPart of ['META-INF/manifest.xml', 'content.xml', 'styles.xml', 'meta.xml']) {
        expect(odtZip.file(requiredPart), `ODT missing ${requiredPart}`).not.toBeNull();
      }
      const odtMeta = await odtZip.file('meta.xml')!.async('string');
      expect(odtMeta).toContain(FIXED_TIMESTAMP_ISO);

      // 3. EPUB ZIP validity, uncompressed mimetype first, and required EPUB 3.0 parts
      const epubBytes = byFormat.get('epub')!.bytes;
      const epubFirst = readFirstLocalZipEntryHeader(epubBytes);
      expect(epubFirst.filename).toBe('mimetype');
      expect(epubFirst.compressionMethod).toBe(0); // STORE (uncompressed)
      const epubZip = await JSZip.loadAsync(epubBytes);
      expect((await epubZip.file('mimetype')!.async('string')).trim()).toBe(
        'application/epub+zip'
      );
      for (const requiredPart of [
        'META-INF/container.xml',
        'OEBPS/content.opf',
        'OEBPS/nav.xhtml',
        'OEBPS/styles/manuscript.css',
      ]) {
        expect(epubZip.file(requiredPart), `EPUB missing ${requiredPart}`).not.toBeNull();
      }
      const opf = await epubZip.file('OEBPS/content.opf')!.async('string');
      expect(opf).toContain(FIXED_TIMESTAMP_ISO);

      // 4. HTML parses with balanced structural tags
      const html = new TextDecoder().decode(byFormat.get('html')!.bytes);
      checkHtmlStructure(html);

      // 5. RTF opens with {\rtf1 and has strictly balanced groups
      const rtf = new TextDecoder().decode(byFormat.get('rtf')!.bytes);
      expect(rtf.startsWith('{\\rtf1')).toBe(true);
      expect(rtf.trim().endsWith('}')).toBe(true);
      const balance = checkBalancedRtfGroups(rtf);
      expect(balance).toEqual({ balanced: true, minDepth: 0, finalDepth: 0 });
    },
    30_000
  );

  it('validates EPUB with EPUBCheck when Java + epubcheck are installed (explicitly skipped with reason otherwise)', async (ctx) => {
    const javaCheck = spawnSync('java', ['-version'], { encoding: 'utf8' });
    const epubcheckCheck = spawnSync('epubcheck', ['--version'], { encoding: 'utf8' });

    if (javaCheck.error || epubcheckCheck.error) {
      const reason =
        'Skipped EPUBCheck: Java and/or epubcheck binary is not installed in this environment.';
      console.info(`[validity.test] ${reason}`);
      ctx.skip();
      return;
    }

    const book = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      formats: ['epub'],
      plates: smallPlates,
    });
    const epubFile = book.artifacts.find((a) => a.format === 'epub')!;
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'valhalla-epubcheck-'));
    const epubPath = path.join(tmpDir, 'book-en.epub');
    try {
      fs.writeFileSync(epubPath, epubFile.bytes);
      const result = spawnSync('epubcheck', [epubPath], { encoding: 'utf8' });
      expect(result.status, result.stderr || result.stdout).toBe(0);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
