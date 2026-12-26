import http from 'node:http';
import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { ALL_EXPORT_FORMATS, generateCorpusBook } from '../src/engine/corpusGenerator';
import { HANDCRAFTED_SANE_LANGUAGES } from '../src/engine/saneStories';
import { createApp } from '../src/server/createApp';
import { ALL_MANUSCRIPT_LANGUAGES } from '../src/types/manuscript';

const FORBIDDEN_STRESS_PATTERNS = [
  /Torture-Test/i,
  /stress-test/i,
  /REDACTED/,
  /Specimen U-01/,
  /\[Vol\./,
  /Meridian Field Dispatch/i,
];

describe('Sane Story Mode (--mode sane)', () => {
  it('generates clean, deterministic 7-format books with headers/footers and zero stress artifacts for en and mr', async () => {
    for (const language of ['en', 'mr'] as const) {
      const first = await generateCorpusBook({
        language,
        mode: 'sane',
        size: 'small',
        seed: 42,
        formats: [...ALL_EXPORT_FORMATS],
      });
      const second = await generateCorpusBook({
        language,
        mode: 'sane',
        size: 'small',
        seed: 42,
        formats: [...ALL_EXPORT_FORMATS],
      });

      expect(first.manifest.mode).toBe('sane');
      expect(first.manifest.storySource).toBe('handcrafted');
      expect(first.manifest.producer).toBe('reference');
      expect(first.manifest.traps).toEqual([]);
      expect(first.manifest.expectedBehaviour).toBe('import-structured');
      expect(first.manifest.expectedChapterCount).toBe(6);

      // Only titlepage + 6 chapters
      expect(first.manifest.expectedSections[0].type).toBe('titlepage');
      expect(first.manifest.expectedSections.slice(1).every((s) => s.type === 'chapter')).toBe(true);
      expect(first.manifest.expectedSections).toHaveLength(7);

      // Zero stress-test structural artifacts, real novella length
      expect(first.manifest.totals.footnotes).toBe(0);
      expect(first.manifest.totals.tables).toBe(0);
      expect(first.manifest.totals.nestedTables).toBe(0);
      expect(first.manifest.totals.lists).toBe(0);
      expect(first.manifest.totals.images).toBe(0);
      expect(first.manifest.totals.equations).toBe(0);
      expect(first.manifest.totals.words).toBeGreaterThanOrEqual(4000);

      // Determinism across identical runs
      expect(first.manifestJson).toBe(second.manifestJson);
      expect(first.artifacts.map((a) => [a.filename, a.sha256])).toEqual(
        second.artifacts.map((a) => [a.filename, a.sha256])
      );

      // Running headers & footers preserved in DOCX
      const docxArtifact = first.artifacts.find((a) => a.format === 'docx')!;
      const docxZip = await JSZip.loadAsync(docxArtifact.bytes);
      const headerXml = await docxZip.file('word/header1.xml')?.async('string');
      const footerXml = await docxZip.file('word/footer1.xml')?.async('string');
      expect(headerXml).toBeTruthy();
      expect(footerXml).toBeTruthy();

      // Zero stress-test jargon across text-based formats
      const decoder = new TextDecoder();
      for (const fmt of ['txt', 'md', 'html', 'rtf'] as const) {
        const art = first.artifacts.find((a) => a.format === fmt)!;
        const text = decoder.decode(art.bytes);
        for (const pat of FORBIDDEN_STRESS_PATTERNS) {
          expect(text, `${language}.${fmt} matched ${pat}`).not.toMatch(pat);
        }
      }
    }
  });

  it('produces full novella-length handcrafted stories for all 12 flagship languages', async () => {
    expect(HANDCRAFTED_SANE_LANGUAGES).toHaveLength(12);
    const decoder = new TextDecoder();

    for (const lang of HANDCRAFTED_SANE_LANGUAGES) {
      const book = await generateCorpusBook({
        language: lang,
        mode: 'sane',
        size: 'small',
        seed: 42,
        formats: ['docx', 'txt', 'md'],
      });

      expect(book.manifest.mode).toBe('sane');
      expect(book.manifest.storySource).toBe('handcrafted');
      expect(book.manifest.expectedChapterCount).toBe(6);
      expect(book.manifest.totals.footnotes).toBe(0);
      expect(book.manifest.totals.tables).toBe(0);
      expect(book.manifest.totals.lists).toBe(0);
      expect(book.manifest.totals.equations).toBe(0);
      expect(book.manifest.totals.images).toBe(0);
      expect(book.manifest.totals.words).toBeGreaterThanOrEqual(3500);

      const txt = decoder.decode(book.artifacts.find((a) => a.format === 'txt')!.bytes);
      for (const pat of FORBIDDEN_STRESS_PATTERNS) {
        expect(txt, `${lang}.txt matched ${pat}`).not.toMatch(pat);
      }
    }
  });

  it('works cleanly across all 58 languages with zero traps, zero stress artifacts, and real novella length', async () => {
    expect(ALL_MANUSCRIPT_LANGUAGES).toHaveLength(58);
    const decoder = new TextDecoder();

    for (const lang of ALL_MANUSCRIPT_LANGUAGES) {
      const book = await generateCorpusBook({
        language: lang,
        mode: 'sane',
        size: 'small',
        seed: 42,
        formats: ['docx', 'txt'],
      });

      expect(book.manifest.mode).toBe('sane');
      expect(book.manifest.producer).toBe('reference');
      expect(book.manifest.traps).toEqual([]);
      expect(book.manifest.expectedChapterCount).toBeGreaterThanOrEqual(6);
      expect(book.manifest.totals.footnotes).toBe(0);
      expect(book.manifest.totals.tables).toBe(0);
      expect(book.manifest.totals.nestedTables).toBe(0);
      expect(book.manifest.totals.lists).toBe(0);
      expect(book.manifest.totals.equations).toBe(0);
      expect(book.manifest.totals.images).toBe(0);
      expect(book.manifest.totals.words).toBeGreaterThanOrEqual(2500);

      const expectedTypes = book.manifest.expectedSections.map((s) => s.type);
      expect(expectedTypes[0]).toBe('titlepage');
      expect(expectedTypes.slice(1).every((t) => t === 'chapter')).toBe(true);

      const txt = decoder.decode(book.artifacts.find((a) => a.format === 'txt')!.bytes);
      for (const pat of FORBIDDEN_STRESS_PATTERNS) {
        expect(txt, `${lang}.txt matched ${pat}`).not.toMatch(pat);
      }
    }
  });

  it('strips wild producers, traps, and legacy font encoding when mode is sane (engine + REST API)', async () => {
    const direct = await generateCorpusBook({
      language: 'mr',
      mode: 'sane',
      size: 'small',
      seed: 42,
      producer: 'pages-observed',
      traps: ['legacy-font-encoding', 'heading-without-text'],
      legacyFont: {
        fontFamily: 'shreelipi',
        version: '7',
        language: 'mr',
        fontName: 'SHREE-DEV7-0714',
      },
      formats: ['docx', 'txt'],
    });

    expect(direct.manifest.mode).toBe('sane');
    expect(direct.manifest.producer).toBe('reference');
    expect(direct.manifest.traps).toEqual([]);
    expect(direct.manifest.legacyFontEncoding).toBeUndefined();

    const app = createApp();
    const server = await new Promise<http.Server>((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      const res = await fetch(`http://127.0.0.1:${port}/api/v1/manuscript/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          languages: ['en', 'mr', 'hi'],
          mode: 'sane',
          producer: 'pages-observed',
          traps: ['legacy-font-encoding'],
          size: 'small',
          seed: 42,
          formats: ['docx', 'rtf', 'txt'],
          responseType: 'json',
        }),
      });
      expect(res.status).toBe(200);
      const body = (await res.json()) as {
        ok: boolean;
        count: number;
        books: Array<{
          slug: string;
          manifest: {
            mode?: string;
            storySource?: string;
            producer: string;
            traps: string[];
            totals: { footnotes: number; tables: number; equations: number; words: number };
          };
        }>;
      };
      expect(body.ok).toBe(true);
      expect(body.count).toBe(3);
      for (const b of body.books) {
        expect(b.slug).toContain('-sane-');
        expect(b.manifest.mode).toBe('sane');
        expect(b.manifest.storySource).toBe('handcrafted');
        expect(b.manifest.producer).toBe('reference');
        expect(b.manifest.traps).toEqual([]);
        expect(b.manifest.totals.footnotes).toBe(0);
        expect(b.manifest.totals.tables).toBe(0);
        expect(b.manifest.totals.equations).toBe(0);
        expect(b.manifest.totals.words).toBeGreaterThanOrEqual(4000);
      }
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it('generates full-length 12-chapter ~52k-word novels in full mode for both handcrafted and language-pack languages', async () => {
    for (const [lang, expectedSource] of [
      ['en', 'handcrafted'],
      ['mr', 'handcrafted'],
      ['pl', 'language-pack'],
    ] as const) {
      const book = await generateCorpusBook({
        language: lang,
        mode: 'sane',
        size: 'full',
        seed: 42,
        formats: ['docx', 'txt'],
      });

      expect(book.manifest.mode).toBe('sane');
      expect(book.manifest.storySource).toBe(expectedSource);
      expect(book.manifest.expectedChapterCount).toBe(12);
      expect(book.manifest.totals.footnotes).toBe(0);
      expect(book.manifest.totals.tables).toBe(0);
      expect(book.manifest.totals.words).toBeGreaterThanOrEqual(45000);
      const docxBytes = book.artifacts.find((a) => a.format === 'docx')!.bytes.byteLength;
      expect(docxBytes).toBeGreaterThan(25000);
    }
  });
});
