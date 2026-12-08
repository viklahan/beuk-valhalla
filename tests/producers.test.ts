import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import JSZip from 'jszip';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { runCli } from '../src/cli/index';
import { generateCorpusBook } from '../src/engine/corpusGenerator';
import { loadNodePlates } from '../src/engine/nodePlates';
import {
  ALL_PRODUCER_IDS,
  BEUK_SECTION_TYPES,
  PRODUCER_PROFILE_LIST,
  resolveProducerId,
} from '../src/engine/producers';
import { createApp } from '../src/server/createApp';

/**
 * Frozen baseline SHA-256 digests recorded from Valhalla v1.1.0 (commit db42335)
 * for `en`, `ar`, `hi`, `ja` (also in corpus-sample/SHA256SUMS) and `mr`
 * (`size: 'small'`, `seed: 42`, `producer: 'reference'`).
 * Never adjust these hashes to match drift — any change in `reference` output
 * MUST fail this test.
 */
const BASELINE_V110_REFERENCE_HASHES: Record<string, Record<string, string>> = {
  en: {
    'book-en.docx': 'c64833025b81a9a3a463f800feafc38990b0db34547feac8b460a811f7c534ab',
    'book-en.epub': '20a0123faf7cd14c146b83d8b66840ece34d62fcb6810968fc9af018725d7346',
    'book-en.html': '241cc40f6703c8da3e32d77820aaf9ab2426ce7e75cda5930d8cf0cd86e1d47e',
    'book-en.md': 'ce4482bd1f38238359324d5899e1f44511c49349019df24ad48183d781f7480a',
    'book-en.odt': '32d6bab3ec04c1dbeb70d2a1bccbea82a5716cd943a0fe301288ee223c42be55',
    'book-en.rtf': '39647fa676524ae563034c5230c19aa03f2bf35ff039993dbf2312687a3eef66',
    'book-en.txt': '586b60f691fd3f4e2811e09acf99a48780e0a881134aa6b26c166c21a577a869',
    'images/plate-05-meridian-seal-small.jpg':
      '4dd329c2d03072372eb50aa0ee169cec1cdbcf9822fba92a97528cfaf11a50d6',
  },
  mr: {
    'book-mr.docx': '5cfefa0dda69afdc85dcf90f26ccbe5330e398b38c04efac0427a32b14141ff9',
    'book-mr.epub': '9c58878d3a2ff72417f65fa497a0469f50f20b2d5c64aac1a3cec4746c1467c0',
    'book-mr.html': 'cb36a506e1feb4ec6c4007e86f939cdc6a9117624d601201e7088910193d2f51',
    'book-mr.md': '8dc0346b283a658b5804920429d15b16f66811ddb869c07d4c895a003fc0fba5',
    'book-mr.odt': '457c50b3ecbe100a2da714a74fa0714178559d00e430a68975a95929a7dec13f',
    'book-mr.rtf': 'ab1fe2f7582c6a9d6e750254a5b4f7f0414ffd7b4adb6f83636b2761bed001f5',
    'book-mr.txt': '9d431a6a3cb3de3d2b55a8f524b46e7f91e9123f35bfe896f8f28b5a2ddb96d3',
    'images/plate-05-meridian-seal-small.jpg':
      '4dd329c2d03072372eb50aa0ee169cec1cdbcf9822fba92a97528cfaf11a50d6',
  },
};

async function readDocxXml(bytes: Uint8Array) {
  const zip = await JSZip.loadAsync(bytes);
  return {
    zip,
    stylesXml: (await zip.file('word/styles.xml')?.async('string')) ?? '',
    documentXml: (await zip.file('word/document.xml')?.async('string')) ?? '',
    appXml: (await zip.file('docProps/app.xml')?.async('string')) ?? null,
  };
}

function parseStyleDefinitions(stylesXml: string): Array<{ type: string; styleId: string; name: string }> {
  const results: Array<{ type: string; styleId: string; name: string }> = [];
  const styleRe = /<w:style\b([^>]*)>([\s\S]*?)<\/w:style>/g;
  let match: RegExpExecArray | null;
  while ((match = styleRe.exec(stylesXml)) !== null) {
    const attrs = match[1];
    const inner = match[2];
    const type = attrs.match(/w:type="([^"]+)"/)?.[1] ?? '';
    const styleId = attrs.match(/w:styleId="([^"]+)"/)?.[1] ?? '';
    const name = inner.match(/<w:name\s+w:val="([^"]+)"/)?.[1] ?? '';
    results.push({ type, styleId, name });
  }
  return results;
}

describe('Producer profiles (v1.2.0 — files from the wild)', () => {
  it('keeps reference producer output 100% byte-identical to Valhalla v1.1.0 (db42335) hashes', async () => {
    const plates = loadNodePlates('small');

    // Verify against pinned v1.1.0 hashes for en and mr
    for (const [lang, expectedMap] of Object.entries(BASELINE_V110_REFERENCE_HASHES)) {
      const book = await generateCorpusBook({
        language: lang as 'en' | 'mr',
        size: 'small',
        seed: 42,
        producer: 'reference',
        plates,
      });

      for (const [filename, expectedSha] of Object.entries(expectedMap)) {
        const art = book.artifacts.find((a) => a.filename === filename);
        expect(art, `Missing reference artifact ${lang}/${filename}`).toBeDefined();
        expect(art!.sha256, `Hash drift detected on reference ${lang}/${filename}`).toBe(expectedSha);
      }

      expect(book.manifest.producer).toBe('reference');
      expect(book.manifest.traps).toEqual([]);
      expect(book.manifest.expectedBehaviour).toBe('import-structured');
      expect(book.manifest.structureSignals).toEqual(['styleNames', 'pageBreaks']);
    }

    // Also verify against corpus-sample/SHA256SUMS (all 7 formats + plate for en, ar, hi, ja)
    const sampleSums = fs
      .readFileSync(path.resolve('corpus-sample', 'SHA256SUMS'), 'utf8')
      .trim()
      .split('\n')
      .map((line) => {
        const [sha, relPath] = line.trim().split(/\s+/);
        return { sha, relPath };
      })
      .filter((row) => !row.relPath.endsWith('/manifest.json'));

    for (const lang of ['ar', 'hi', 'ja'] as const) {
      const book = await generateCorpusBook({
        language: lang,
        size: 'small',
        seed: 42,
        producer: 'reference',
        plates,
      });
      const expectedForLang = sampleSums.filter((r) => r.relPath.startsWith(`${lang}/`));
      expect(expectedForLang.length).toBeGreaterThanOrEqual(8);
      for (const row of expectedForLang) {
        const filename = row.relPath.slice(lang.length + 1);
        const art = book.artifacts.find((a) => a.filename === filename);
        expect(art, `Missing artifact ${row.relPath}`).toBeDefined();
        expect(art!.sha256, `Hash drift on ${row.relPath}`).toBe(row.sha);
      }
    }
  });

  it('pages-observed defines strictly Default, Body, Heading (outlineLvl=0), TOC 1 (zero Heading 1..9) and emits all sub-headings as plain Body', async () => {
    for (const includeFootnotes of [true, false]) {
      for (const lang of ['en', 'mr'] as const) {
        const book = await generateCorpusBook({
          language: lang,
          size: 'small',
          seed: 42,
          producer: 'pages-observed',
          formats: ['docx'],
          features: { includeEmbeddedPlates: false, includeFootnotes },
          plates: [],
        });

        const docxArt = book.artifacts.find((a) => a.format === 'docx')!;
        const { stylesXml, documentXml } = await readDocxXml(docxArt.bytes);
        const defs = parseStyleDefinitions(stylesXml);
        const paraDefs = defs.filter((d) => d.type === 'paragraph');

        // Rule 1: ZERO styles named "heading 1".."heading 9" (any case, any spacing)
        for (const def of defs) {
          expect(
            def.name,
            `pages-observed must never define numbered heading style "${def.name}"`
          ).not.toMatch(/^heading\s*[1-9]$/i);
          expect(
            def.styleId,
            `pages-observed must never define numbered heading styleId "${def.styleId}"`
          ).not.toMatch(/^heading\s*[1-9]$/i);
        }

        // Rule 2: Paragraph styles strictly limited to Default, Body, Heading, TOC 1 (+ footnote text ONLY when footnotes exist)
        const allowedParaNames = new Set(['Default', 'Body', 'Heading', 'TOC 1']);
        if (includeFootnotes) {
          allowedParaNames.add('footnote text');
        }
        const actualParaNames = new Set(paraDefs.map((d) => d.name));
        expect(actualParaNames).toEqual(allowedParaNames);

        // If no footnotes, character footnote style must not be present either
        if (!includeFootnotes) {
          expect(defs.some((d) => d.styleId === 'FootnoteReference')).toBe(false);
          expect(defs.some((d) => d.styleId === 'FootnoteText')).toBe(false);
        }

        // Every <w:pStyle> used in word/document.xml must belong to the observed 4 styles only
        const usedPStyles = new Set(
          Array.from(documentXml.matchAll(/<w:pStyle\s+w:val="([^"]+)"\/>/g)).map((m) => m[1])
        );
        for (const sId of usedPStyles) {
          expect(
            ['Default', 'Body', 'Heading', 'TOC1'].includes(sId),
            `Unexpected w:pStyle "${sId}" used in pages-observed document.xml (${lang})`
          ).toBe(true);
        }

        // Rule 3: Every sub-heading in the manuscript MUST be emitted as a plain Body paragraph (never a Heading style)
        const subheadings = book.document.sections.flatMap((sec) =>
          sec.blocks.filter((b) => b.type === 'subheading').map((b) => b.text)
        );
        expect(subheadings.length).toBeGreaterThan(0);

        const paragraphs = Array.from(documentXml.matchAll(/<w:p\b[^>]*>[\s\S]*?<\/w:p>/g)).map(
          (m) => m[0]
        );
        for (const subText of subheadings) {
          const escaped = subText
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
          const matchingPara = paragraphs.find((p) => p.includes(`>${escaped}<`));
          expect(
            matchingPara,
            `Sub-heading "${subText}" not found in pages-observed document.xml`
          ).toBeDefined();
          expect(matchingPara!).toContain('<w:pStyle w:val="Body"/>');
          expect(matchingPara!).not.toContain('<w:pStyle w:val="Heading"/>');
          expect(matchingPara!).not.toMatch(/w:pStyle w:val="Heading[1-9]"/i);
        }
      }
    }
  });

  it('reproduces EVERY observed feature of the 2026-12-08 pages-observed regression file with Beuk section names', async () => {
    expect(resolveProducerId('pages')).toBe('pages-observed');

    const book = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'pages-observed',
      formats: ['docx'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });

    const docxArt = book.artifacts.find((a) => a.format === 'docx')!;
    const { stylesXml, documentXml, appXml } = await readDocxXml(docxArt.bytes);

    // 1. Style named "Heading" (styleId="Heading", no number) carrying outlineLvl="0"
    expect(stylesXml).toContain('w:styleId="Heading"');
    expect(stylesXml).toContain('<w:name w:val="Heading"/>');
    expect(stylesXml).toMatch(/w:styleId="Heading"[\s\S]*?<w:outlineLvl w:val="0"\/>/);

    // 2. Body styles "Default" and "Body"
    expect(stylesXml).toContain('w:styleId="Default"');
    expect(stylesXml).toContain('<w:name w:val="Default"/>');
    expect(stylesXml).toContain('w:styleId="Body"');
    expect(stylesXml).toContain('<w:name w:val="Body"/>');
    expect(documentXml).toContain('<w:pStyle w:val="Body"/>');
    expect(documentXml).toContain('<w:pStyle w:val="Default"/>');

    // 3. Typed TOC 1 with roman & arabic page numbers glued onto titles
    expect(stylesXml).toContain('<w:name w:val="TOC 1"/>');
    expect(documentXml).toContain('<w:pStyle w:val="TOC1"/>');
    expect(documentXml).toContain('PrefaceIII');
    expect(documentXml).toMatch(/<w:pStyle w:val="TOC1"\/>[\s\S]*?<w:t>[^<]+7<\/w:t>/);

    // 4. Empty page-break paragraph before headings
    expect(documentXml).toContain('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');

    // 5. Title page of plain Body paragraphs with title, subtitle, "By …", and fictional contact block
    expect(documentXml).toContain('clara.halvorsen@example.invalid');
    expect(documentXml).toContain('+41 22 555 0142');
    expect(documentXml).toContain('Geneva, Switzerland');

    // 6. Dedication as plain Body paragraphs
    expect(documentXml).toContain('<w:t>Dedication</w:t>');

    // 7. Preface and Back Matter (Acknowledgements, Afterword, Glossary) under same "Heading" style
    expect(documentXml).toMatch(/<w:pStyle w:val="Heading"\/>[\s\S]*?<w:t>Preface<\/w:t>/);
    expect(documentXml).toMatch(/<w:pStyle w:val="Heading"\/>[\s\S]*?<w:t>Acknowledgements<\/w:t>/);
    expect(documentXml).toMatch(/<w:pStyle w:val="Heading"\/>[\s\S]*?<w:t>Afterword<\/w:t>/);
    expect(documentXml).toMatch(/<w:pStyle w:val="Heading"\/>[\s\S]*?<w:t>Glossary<\/w:t>/);

    // 8. docProps/app.xml MUST be omitted
    expect(appXml).toBeNull();

    // 9. Manifest structural truth using Beuk's exact section vocabulary
    expect(book.manifest.producer).toBe('pages-observed');
    expect(book.manifest.expectedBehaviour).toBe('import-structured');
    expect(book.manifest.structureSignals).toEqual(
      expect.arrayContaining(['outlineLevels', 'typedToc', 'pageBreaks'])
    );
    const types = book.manifest.expectedSections.map((s) => s.type);
    expect(types).toContain('titlepage');
    expect(types).toContain('dedication');
    expect(types).toContain('toc');
    expect(types).toContain('preface');
    expect(types).toContain('chapter');
    expect(types).toContain('acknowledgments');
    expect(types).not.toContain('title-page');
    expect(types).not.toContain('frontmatter');
    expect(types).not.toContain('afterword');
    expect(types).not.toContain('glossary');

    // Afterword & Glossary MUST be type: "unknown" with their heading as title
    expect(book.manifest.expectedSections).toContainEqual({
      kind: 'back',
      type: 'unknown',
      title: 'Afterword',
    });
    expect(book.manifest.expectedSections).toContainEqual({
      kind: 'back',
      type: 'unknown',
      title: 'Glossary',
    });
    expect(book.manifest.expectedChapterCount).toBe(2);
  });

  it('uses ONLY Beuk section names (or "unknown") in expectedSections across all 10 producers', async () => {
    const allowedTypes = new Set<string>(BEUK_SECTION_TYPES);
    for (const producer of ALL_PRODUCER_IDS) {
      const book = await generateCorpusBook({
        language: 'en',
        size: 'small',
        seed: 42,
        producer,
        formats: ['docx'],
        features: { includeEmbeddedPlates: false },
        plates: [],
      });
      expect(book.manifest.expectedSections.length).toBeGreaterThan(0);
      for (const sec of book.manifest.expectedSections) {
        expect(
          allowedTypes.has(sec.type),
          `Invalid section type "${sec.type}" in producer "${producer}"`
        ).toBe(true);
        expect(sec.title.length).toBeGreaterThan(0);
      }
    }
  });

  it('honestly marks uncalibrated app profiles as UNVERIFIED and cites no unchecked ISO §17 numbers', () => {
    for (const profile of PRODUCER_PROFILE_LIST) {
      if (profile.id === 'reference') {
        expect(profile.verifiedStatus).toBe('reference');
      } else if (profile.id === 'pages-observed') {
        expect(profile.verifiedStatus).toBe('observed-2026-12-08');
      } else {
        expect(profile.verifiedStatus).toBe('unverified');
        for (const f of profile.features) {
          expect(f.appVerification).toBe('unverified');
        }
      }
    }

    const docsText = fs.readFileSync(path.resolve('docs', 'producers.md'), 'utf8');
    expect(docsText).not.toMatch(/§\d+/);
    expect(docsText).toContain('UNVERIFIED');
    expect(docsText).toContain('Observed');
  });

  it('encodes word-win and word-mac with built-in heading 1/2/3, TOC field, pageBreakBefore, sectPr, and distinct app.xml', async () => {
    const winBook = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'word-win',
      formats: ['docx'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });
    const macBook = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'word-mac',
      formats: ['docx'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });

    const winDocx = await readDocxXml(winBook.artifacts.find((a) => a.format === 'docx')!.bytes);
    const macDocx = await readDocxXml(macBook.artifacts.find((a) => a.format === 'docx')!.bytes);

    expect(winDocx.stylesXml).toContain('<w:name w:val="heading 1"/>');
    expect(winDocx.stylesXml).toContain('<w:name w:val="heading 2"/>');
    expect(winDocx.stylesXml).toContain('<w:name w:val="heading 3"/>');
    expect(winDocx.stylesXml).toContain('<w:pageBreakBefore/>');
    expect(winDocx.documentXml).toContain('TOC \\o "1-3"');
    expect(winDocx.documentXml).toContain('<w:fldChar w:fldCharType="begin"/>');
    expect(winDocx.documentXml).toContain('<w:fldChar w:fldCharType="separate"/>');
    expect(winDocx.documentXml).toContain('<w:fldChar w:fldCharType="end"/>');
    expect(winDocx.documentXml).toContain('<w:type w:val="nextPage"/>');
    expect(winDocx.appXml).toContain('<Application>Microsoft Office Word</Application>');
    expect(macDocx.appXml).toContain('<Application>Microsoft Macintosh Word</Application>');
    expect(winBook.manifest.structureSignals).toContain('tocField');
  });

  it('encodes google-docs with Title/Subtitle, direct Arial formatting, empty spacer paragraphs, and w:numPr', async () => {
    const book = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'google-docs',
      formats: ['docx'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });

    const { stylesXml, documentXml, appXml } = await readDocxXml(
      book.artifacts.find((a) => a.format === 'docx')!.bytes
    );
    expect(stylesXml).toContain('w:styleId="Title"');
    expect(stylesXml).toContain('w:styleId="Subtitle"');
    expect(documentXml).toContain('w:ascii="Arial"');
    expect(documentXml).toContain('<w:p><w:pPr><w:pStyle w:val="Normal"/></w:pPr></w:p>');
    expect(documentXml).toContain('<w:numPr>');
    expect(appXml).toBeNull();
  });

  it('encodes libreoffice DOCX and ODT with Heading inheritance and outline levels', async () => {
    const book = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'libreoffice',
      formats: ['docx', 'odt'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });

    const docx = await readDocxXml(book.artifacts.find((a) => a.format === 'docx')!.bytes);
    expect(docx.stylesXml).toContain('w:styleId="ChapterHeadingLO"');
    expect(docx.stylesXml).toContain('<w:basedOn w:val="Heading"/>');
    expect(docx.appXml).toContain('LibreOffice');

    const odtZip = await JSZip.loadAsync(book.artifacts.find((a) => a.format === 'odt')!.bytes);
    const odtStyles = (await odtZip.file('styles.xml')?.async('string')) ?? '';
    const odtContent = (await odtZip.file('content.xml')?.async('string')) ?? '';
    const odtMeta = (await odtZip.file('meta.xml')?.async('string')) ?? '';
    expect(odtStyles).toContain('style:parent-style-name="Heading"');
    expect(odtStyles).toContain('style:default-outline-level="1"');
    expect(odtContent).toContain('text:style-name="Chapter_20_Heading"');
    expect(odtContent).toContain('text:outline-level="1"');
    expect(odtMeta).toContain('<meta:generator>LibreOffice/24.8</meta:generator>');
  });

  it('encodes custom-styles with inherited outlineLvl via w:basedOn AND direct paragraph outlineLvl with no heading style', async () => {
    const book = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'custom-styles',
      formats: ['docx'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });

    const { stylesXml, documentXml } = await readDocxXml(
      book.artifacts.find((a) => a.format === 'docx')!.bytes
    );

    const ctMatch = stylesXml.match(/<w:style[^>]*w:styleId="CT"[^>]*>([\s\S]*?)<\/w:style>/);
    expect(ctMatch).not.toBeNull();
    expect(ctMatch![1]).toContain('<w:name w:val="Chapter Title"/>');
    expect(ctMatch![1]).toContain('<w:basedOn w:val="BaseChapterHeading"/>');
    expect(ctMatch![1]).not.toContain('<w:outlineLvl');

    const baseMatch = stylesXml.match(
      /<w:style[^>]*w:styleId="BaseChapterHeading"[^>]*>([\s\S]*?)<\/w:style>/
    );
    expect(baseMatch).not.toBeNull();
    expect(baseMatch![1]).toContain('<w:outlineLvl w:val="0"/>');

    expect(documentXml).toMatch(/<w:pStyle w:val="Normal"\/>\s*<w:outlineLvl w:val="0"\/>/);
  });

  it('encodes scrivener-compile (DOCX direct "Chapter One" + RTF \\outlinelevel0), hand-formatted, and typed-only', async () => {
    const scriv = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'scrivener-compile',
      formats: ['docx', 'rtf'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });
    const scrivDocx = await readDocxXml(scriv.artifacts.find((a) => a.format === 'docx')!.bytes);
    const scrivRtf = new TextDecoder().decode(scriv.artifacts.find((a) => a.format === 'rtf')!.bytes);
    expect(scrivDocx.stylesXml).not.toContain('Heading1');
    expect(scrivDocx.documentXml).toContain('Chapter One');
    expect(scrivDocx.documentXml).toContain('Chapter Two');
    expect(scrivRtf).toContain('\\outlinelevel0');
    expect(scrivRtf).toContain('Chapter One');

    const hand = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'hand-formatted',
      formats: ['docx', 'txt'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });
    const handDocx = await readDocxXml(hand.artifacts.find((a) => a.format === 'docx')!.bytes);
    expect(handDocx.stylesXml).not.toContain('Heading');
    expect(handDocx.stylesXml).not.toContain('outlineLvl');
    expect(handDocx.documentXml).toContain('CHAPTER 1');
    expect(handDocx.documentXml).toContain('* * *');
    expect(handDocx.documentXml).toContain('<w:br w:type="page"/>');

    const typed = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'typed-only',
      formats: ['md', 'txt', 'docx'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });
    const typedMd = new TextDecoder().decode(typed.artifacts.find((a) => a.format === 'md')!.bytes);
    const typedTxt = new TextDecoder().decode(typed.artifacts.find((a) => a.format === 'txt')!.bytes);
    expect(typedMd).toMatch(/\n={3,}\n/);
    expect(typedMd).toMatch(/\n2\. /);
    expect(typedTxt).toMatch(/\n2\. /);
    expect(typed.manifest.structureSignals).toEqual(['typedChapterLines']);
  });

  it('is 100% deterministic across all 10 producer profiles', async () => {
    for (const producer of ALL_PRODUCER_IDS) {
      const a = await generateCorpusBook({
        language: 'en',
        size: 'small',
        seed: 42,
        producer,
        formats: ['docx', 'rtf', 'odt', 'md', 'txt'],
        features: { includeEmbeddedPlates: false },
        plates: [],
      });
      const b = await generateCorpusBook({
        language: 'en',
        size: 'small',
        seed: 42,
        producer,
        formats: ['docx', 'rtf', 'odt', 'md', 'txt'],
        features: { includeEmbeddedPlates: false },
        plates: [],
      });

      expect(a.artifacts.map((x) => [x.filename, x.sha256])).toEqual(
        b.artifacts.map((x) => [x.filename, x.sha256])
      );
    }
  });

  it('writes <out>/<lang>/<producer>/* via CLI and serves GET /api/v1/producers + POST export', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'valhalla-cli-prod-'));
    try {
      await runCli([
        'generate',
        '--lang',
        'en',
        '--size',
        'small',
        '--seed',
        '42',
        '--producer',
        'pages,google-docs',
        '--formats',
        'docx',
        '--no-plates',
        '--out',
        tmpDir,
      ]);

      expect(fs.existsSync(path.join(tmpDir, 'en', 'pages-observed', 'book-en.docx'))).toBe(true);
      expect(fs.existsSync(path.join(tmpDir, 'en', 'pages-observed', 'manifest.json'))).toBe(true);
      expect(fs.existsSync(path.join(tmpDir, 'en', 'google-docs', 'book-en.docx'))).toBe(true);
      const sums = fs.readFileSync(path.join(tmpDir, 'SHA256SUMS'), 'utf8');
      expect(sums).toContain('en/pages-observed/book-en.docx');
      expect(sums).toContain('en/google-docs/book-en.docx');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }

    const app = createApp();
    const listRes = await request(app).get('/api/v1/producers');
    expect(listRes.status).toBe(200);
    expect(listRes.body.count).toBe(ALL_PRODUCER_IDS.length);

    const exportRes = await request(app)
      .post('/api/v1/manuscript/export')
      .send({
        language: 'en',
        producer: 'pages',
        size: 'small',
        formats: ['docx'],
        features: { includeEmbeddedPlates: false },
      });
    expect(exportRes.status).toBe(200);
    expect(exportRes.body.books[0].manifest.producer).toBe('pages-observed');
  });
});
