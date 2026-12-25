import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { generateCorpusBook } from '../src/engine/corpusGenerator';
import { ALL_TRAP_IDS, type TrapId } from '../src/engine/producers';

async function getDocxXml(bytes: Uint8Array) {
  const zip = await JSZip.loadAsync(bytes);
  return {
    stylesXml: (await zip.file('word/styles.xml')?.async('string')) ?? '',
    documentXml: (await zip.file('word/document.xml')?.async('string')) ?? '',
  };
}

describe('Structural trap catalogue (--trap)', () => {
  it('applies every named trap cleanly on top of word-win and records traps in manifest', async () => {
    const combinedTraps: TrapId[] = [
      'typed-toc-page-numbers',
      'preface-first',
      'contact-block-on-title-page',
      'backslash-in-title',
      'afterword-and-glossary',
      'empty-paragraph-spacing',
      'heading-without-text',
      'toc-field-not-updated',
    ];

    const book = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'word-win',
      traps: combinedTraps,
      formats: ['docx', 'md', 'txt', 'rtf'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });

    const { documentXml } = await getDocxXml(
      book.artifacts.find((a) => a.format === 'docx')!.bytes
    );

    // typed-toc-page-numbers
    expect(documentXml).toContain('PrefaceIII');
    // preface-first
    expect(documentXml).toMatch(/<w:pStyle w:val="Heading1"\/>[\s\S]*?<w:t>Preface<\/w:t>/);
    // contact-block-on-title-page
    expect(documentXml).toContain('clara.halvorsen@example.invalid');
    // backslash-in-title
    expect(documentXml).toContain('\\</w:t>');
    expect(
      book.manifest.expectedSections.some((s) => s.type === 'chapter' && s.title.endsWith('\\'))
    ).toBe(true);
    // afterword-and-glossary
    expect(documentXml).toContain('<w:t>Acknowledgements</w:t>');
    expect(documentXml).toContain('<w:t>Afterword</w:t>');
    expect(documentXml).toContain('<w:t>Glossary</w:t>');
    // empty-paragraph-spacing
    expect(documentXml).toContain('<w:p><w:pPr><w:pStyle w:val="Normal"/></w:pPr></w:p>');
    // heading-without-text
    expect(documentXml).toContain('<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr></w:p>');
    // toc-field-not-updated
    expect(documentXml).toContain('Draft Section 1 (Unupdated Working Title)');

    expect(book.manifest.traps).toEqual([...combinedTraps].sort());
    expect(book.manifest.expectedBehaviour).toBe('import-structured');
  });

  it('sets structureSignals=["none"] and expectedBehaviour="warn" when no-structure-signals trap is active', async () => {
    const book = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'hand-formatted',
      traps: ['no-structure-signals'],
      formats: ['docx', 'md', 'txt'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });

    const { documentXml } = await getDocxXml(
      book.artifacts.find((a) => a.format === 'docx')!.bytes
    );

    expect(documentXml).not.toContain('<w:br w:type="page"/>');
    expect(documentXml).not.toContain('CHAPTER 1');
    expect(documentXml).not.toContain('outlineLvl');
    expect(book.manifest.structureSignals).toEqual(['none']);
    expect(book.manifest.expectedBehaviour).toBe('warn');
  });

  it('exposes all documented trap IDs including exclusive seeded-mole', () => {
    expect(ALL_TRAP_IDS).toEqual(
      expect.arrayContaining([
        'typed-toc-page-numbers',
        'preface-first',
        'contact-block-on-title-page',
        'backslash-in-title',
        'afterword-and-glossary',
        'empty-paragraph-spacing',
        'heading-without-text',
        'toc-field-not-updated',
        'no-structure-signals',
        'legacy-font-encoding',
        'seeded-mole',
      ])
    );
  });

  it('seeded-mole is exclusive, emits the verbatim THE GLASS HARBOR fixture across all 7 formats, and produces accurate 30-chapter manifest truth', async () => {
    const book = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'pages-observed',
      // Pass other traps alongside seeded-mole to verify exclusivity strips them
      traps: ['seeded-mole', 'preface-first', 'backslash-in-title', 'no-structure-signals'],
      formats: ['docx', 'rtf', 'odt', 'html', 'md', 'txt', 'epub'],
      features: { includeEmbeddedPlates: true },
      plates: [],
    });

    // Mutual exclusivity: only seeded-mole survives in manifest.traps
    expect(book.manifest.traps).toEqual(['seeded-mole']);
    expect(book.manifest.title).toBe('THE GLASS HARBOR');
    expect(book.manifest.isbn).toBe('978-0-00000-000-0');
    expect(book.manifest.isFictionalIsbn).toBe(true);
    expect(book.manifest.expectedChapterCount).toBe(30);
    expect(book.manifest.expectedBehaviour).toBe('import-structured');
    expect(book.manifest.structureSignals).toEqual(['typedToc', 'typedChapterLines']);
    expect(book.manifest.totals.sceneBreaks).toBe(60);
    expect(book.manifest.totals.images).toBe(0);

    // Beuk section vocabulary check: titlepage, toc, 30 chapters, unknown ("ABOUT THE AUTHOR")
    expect(book.manifest.expectedSections[0]).toEqual({
      kind: 'front',
      type: 'titlepage',
      title: 'THE GLASS HARBOR',
    });
    expect(book.manifest.expectedSections[1]).toEqual({
      kind: 'front',
      type: 'toc',
      title: 'TABLE OF CONTENTS',
    });
    expect(book.manifest.expectedSections.filter((s) => s.type === 'chapter')).toHaveLength(30);
    expect(book.manifest.expectedSections[book.manifest.expectedSections.length - 1]).toEqual({
      kind: 'back',
      type: 'unknown',
      title: 'ABOUT THE AUTHOR',
    });

    // Verbatim .txt byte-for-byte check (322,560 bytes, exact SHA-256)
    const txtArt = book.artifacts.find((a) => a.format === 'txt')!;
    expect(txtArt.bytes.byteLength).toBe(322560);
    expect(txtArt.sha256).toBe('692771a7ce47d1efad29354480b9e5956d26a1fd41c162e2e8b8cc1dbaa72e6c');
    const txtStr = Buffer.from(txtArt.bytes).toString('utf8');
    expect(txtStr).toContain('\r\n');
    expect(txtStr).toContain('\u00A0');
    expect(txtStr).toContain('\u00AD');
    expect(txtStr).toContain('\u200B');
    expect(txtStr).toContain('â€”');
    expect(txtStr).toContain('[cut this line later]');
    expect(txtStr).toContain('CHAPTER 30: OPEN WATER');
    expect(txtStr).toContain('ABOUT THE AUTHOR');

    // .md carries verbatim text and does NOT attach Meridian images/ plates
    expect(book.artifacts.some((a) => a.format === 'image')).toBe(false);
    const mdArt = book.artifacts.find((a) => a.format === 'md')!;
    expect(mdArt.sha256).toBe(txtArt.sha256);

    // .docx carries all lines cleanly in Normal paragraphs without heading styles
    const { stylesXml, documentXml } = await getDocxXml(
      book.artifacts.find((a) => a.format === 'docx')!.bytes
    );
    expect(stylesXml).not.toContain('Heading1');
    expect(documentXml).toContain('THE GLASS HARBOR');
    expect(documentXml).toContain('CHAPTER 30: OPEN WATER');
    expect(documentXml).toContain('â€”');
    expect(documentXml).toContain('[cut this line later]');
    expect(documentXml).toContain('ABOUT THE AUTHOR');

    // .rtf, .odt, .html, .epub all valid and carry THE GLASS HARBOR
    const rtfStr = Buffer.from(book.artifacts.find((a) => a.format === 'rtf')!.bytes).toString('utf8');
    expect(rtfStr.startsWith('{\\rtf1')).toBe(true);
    expect(rtfStr).toContain('THE GLASS HARBOR');
    expect(rtfStr).toContain('ABOUT THE AUTHOR');

    const htmlStr = Buffer.from(book.artifacts.find((a) => a.format === 'html')!.bytes).toString('utf8');
    expect(htmlStr).toContain('<title>THE GLASS HARBOR');
    expect(htmlStr).toContain('CHAPTER 30: OPEN WATER');

    const odtZip = await JSZip.loadAsync(book.artifacts.find((a) => a.format === 'odt')!.bytes);
    const odtContent = await odtZip.file('content.xml')!.async('string');
    expect(odtContent).toContain('THE GLASS HARBOR');
    expect(odtContent).toContain('ABOUT THE AUTHOR');

    const epubZip = await JSZip.loadAsync(book.artifacts.find((a) => a.format === 'epub')!.bytes);
    const epubXhtml = await epubZip.file('OEBPS/chapters/manuscript.xhtml')!.async('string');
    expect(epubXhtml).toContain('THE GLASS HARBOR');
    expect(epubXhtml).toContain('CHAPTER 30: OPEN WATER');

    // Determinism: second run matches SHA-256 across every artifact
    const book2 = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'pages-observed',
      traps: ['seeded-mole'],
      formats: ['docx', 'rtf', 'odt', 'html', 'md', 'txt', 'epub'],
      features: { includeEmbeddedPlates: true },
      plates: [],
    });
    expect(book2.artifacts.map((a) => [a.filename, a.sha256])).toEqual(
      book.artifacts.map((a) => [a.filename, a.sha256])
    );
  });

  it('seeded-mole at size="full" deterministically expands inside all 30 chapters to ~120k words while keeping exact structure and defects', async () => {
    const fullBook = await generateCorpusBook({
      language: 'en',
      size: 'full',
      seed: 42,
      producer: 'reference',
      traps: ['seeded-mole'],
      formats: ['docx', 'rtf', 'odt', 'html', 'md', 'txt', 'epub'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });

    expect(fullBook.manifest.title).toBe('THE GLASS HARBOR');
    expect(fullBook.manifest.traps).toEqual(['seeded-mole']);
    expect(fullBook.manifest.expectedChapterCount).toBe(30);
    expect(fullBook.manifest.expectedSections.filter((s) => s.type === 'chapter')).toHaveLength(30);
    expect(fullBook.manifest.totals.words).toBeGreaterThanOrEqual(118_000);
    expect(fullBook.manifest.totals.words).toBeLessThanOrEqual(126_000);
    // 30 chapters * (2 original + 4 appended) = 180 scene breaks
    expect(fullBook.manifest.totals.sceneBreaks).toBe(180);

    const txtStr = Buffer.from(fullBook.artifacts.find((a) => a.format === 'txt')!.bytes).toString('utf8');
    // Still has exactly one Title, one TOC, one PART ONE / PART II / part three, and one ABOUT THE AUTHOR
    expect(txtStr.match(/TABLE OF CONTENTS/g)).toHaveLength(1);
    expect(txtStr.match(/PART ONE: THE BREAKWATER/g)).toHaveLength(1);
    expect(txtStr.match(/PART II - THE CUSTOMS LEDGER/g)).toHaveLength(1);
    expect(txtStr.match(/part three: open water/g)).toHaveLength(1);
    expect(txtStr.match(/ABOUT THE AUTHOR/g)).toHaveLength(1);

    // Running headers are monotonically renumbered (2, 3, 4, ...)
    const headerNums = Array.from(txtStr.matchAll(/^THE GLASS HARBOR {10,}(\d+)$/gm), (m) => Number(m[1]));
    expect(headerNums.length).toBeGreaterThan(10);
    expect(headerNums).toEqual(headerNums.map((_, i) => i + 2));

    // All parser-stress defects preserved
    expect(txtStr).toContain('\u00A0');
    expect(txtStr).toContain('\u00AD');
    expect(txtStr).toContain('\u200B');
    expect(txtStr).toContain('â€”');
    expect(txtStr).toContain('[cut this line later]');

    // Deterministic across runs
    const fullBook2 = await generateCorpusBook({
      language: 'en',
      size: 'full',
      seed: 42,
      producer: 'reference',
      traps: ['seeded-mole'],
      formats: ['txt', 'docx', 'rtf'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });
    for (const fmt of ['txt', 'docx', 'rtf'] as const) {
      expect(fullBook2.artifacts.find((a) => a.format === fmt)!.sha256).toBe(
        fullBook.artifacts.find((a) => a.format === fmt)!.sha256
      );
    }
  }, 30_000);

  it('legacy-font-encoding encodes Marathi into Shree-Lipi 7 (SHREE-DEV7-0714) across all 7 formats while keeping manifest in Unicode NFC and marked UNVERIFIED', async () => {
    const book = await generateCorpusBook({
      language: 'mr',
      size: 'small',
      seed: 42,
      producer: 'reference',
      traps: ['legacy-font-encoding'],
      legacyFont: {
        fontFamily: 'shreelipi',
        version: '7',
        language: 'mr',
        fontName: 'SHREE-DEV7-0714',
      },
      formats: ['docx', 'rtf', 'odt', 'html', 'md', 'txt', 'epub'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });

    // Ground-truth manifest stays Unicode NFC Marathi and records UNVERIFIED legacy font metadata
    expect(book.manifest.traps).toEqual(['legacy-font-encoding']);
    expect(book.manifest.title).toMatch(/[\u0900-\u097F]/);
    expect(book.manifest.sections[0].canonicalPlainText).toMatch(/[\u0900-\u097F]/);
    expect(book.manifest.legacyFontEncoding).toBeDefined();
    expect(book.manifest.legacyFontEncoding).toMatchObject({
      fontFamily: 'shreelipi',
      version: '7',
      language: 'mr',
      fontName: 'SHREE-DEV7-0714',
      tableId: 'shreelipi-7-devanagari',
      verificationStatus: 'unverified',
    });
    expect(book.manifest.legacyFontEncoding!.encodedDevanagariCodePoints).toBeGreaterThan(5000);
    expect(book.manifest.legacyFontEncoding!.samplePairs.length).toBeGreaterThan(0);

    // Every emitted artifact has zero stray Unicode Devanagari in its body text
    const txtStr = Buffer.from(book.artifacts.find((a) => a.format === 'txt')!.bytes).toString('utf8');
    const mdStr = Buffer.from(book.artifacts.find((a) => a.format === 'md')!.bytes).toString('utf8');
    const rtfStr = Buffer.from(book.artifacts.find((a) => a.format === 'rtf')!.bytes).toString('utf8');
    const htmlStr = Buffer.from(book.artifacts.find((a) => a.format === 'html')!.bytes).toString('utf8');

    expect(txtStr).not.toMatch(/[\u0900-\u097F]/);
    expect(mdStr).not.toMatch(/[\u0900-\u097F]/);
    expect(rtfStr).not.toMatch(/[\u0900-\u097F]/);
    expect(htmlStr).not.toMatch(/[\u0900-\u097F]/);

    // Font face SHREE-DEV7-0714 is declared in styled formats
    expect(rtfStr).toContain('SHREE-DEV7-0714');
    expect(htmlStr).toContain('SHREE-DEV7-0714');

    const { stylesXml, documentXml } = await getDocxXml(
      book.artifacts.find((a) => a.format === 'docx')!.bytes
    );
    expect(stylesXml).toContain('SHREE-DEV7-0714');
    expect(documentXml).toContain('SHREE-DEV7-0714');
    expect(documentXml).not.toMatch(/[\u0900-\u097F]/);

    const odtZip = await JSZip.loadAsync(book.artifacts.find((a) => a.format === 'odt')!.bytes);
    const odtStyles = await odtZip.file('styles.xml')!.async('string');
    const odtContent = await odtZip.file('content.xml')!.async('string');
    expect(odtStyles).toContain('SHREE-DEV7-0714');
    expect(odtContent).not.toMatch(/[\u0900-\u097F]/);

    const epubZip = await JSZip.loadAsync(book.artifacts.find((a) => a.format === 'epub')!.bytes);
    const epubCss = await epubZip.file('OEBPS/styles/manuscript.css')!.async('string');
    expect(epubCss).toContain('SHREE-DEV7-0714');
    const epubXhtmlFiles = Object.values(epubZip.files).filter((f) => f.name.endsWith('.xhtml'));
    expect(epubXhtmlFiles.length).toBeGreaterThan(0);
    for (const f of epubXhtmlFiles) {
      const content = await f.async('string');
      expect(content, `EPUB file ${f.name}`).not.toMatch(/[\u0900-\u097F]/);
    }

    // Determinism check
    const book2 = await generateCorpusBook({
      language: 'mr',
      size: 'small',
      seed: 42,
      producer: 'reference',
      traps: ['legacy-font-encoding'],
      legacyFont: {
        fontFamily: 'shreelipi',
        version: '7',
        language: 'mr',
        fontName: 'SHREE-DEV7-0714',
      },
      formats: ['docx', 'rtf', 'txt'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });
    for (const fmt of ['docx', 'rtf', 'txt'] as const) {
      expect(book2.artifacts.find((a) => a.format === fmt)!.sha256).toBe(
        book.artifacts.find((a) => a.format === fmt)!.sha256
      );
    }

    // Sister font SHREE-DEV7-0708 uses the same Shree-Lipi 7 table while declaring SHREE-DEV7-0708
    const sisterBook = await generateCorpusBook({
      language: 'mr',
      size: 'small',
      seed: 42,
      producer: 'reference',
      traps: ['legacy-font-encoding'],
      legacyFont: {
        fontFamily: 'shreelipi',
        version: '7',
        language: 'mr',
        fontName: 'SHREE-DEV7-0708',
      },
      formats: ['docx', 'txt'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });
    expect(sisterBook.manifest.legacyFontEncoding?.tableId).toBe('shreelipi-7-devanagari');
    expect(sisterBook.manifest.legacyFontEncoding?.fontName).toBe('SHREE-DEV7-0708');
    expect(sisterBook.artifacts.find((a) => a.format === 'txt')!.sha256).toBe(
      book.artifacts.find((a) => a.format === 'txt')!.sha256
    );
    const sisterDocx = await getDocxXml(sisterBook.artifacts.find((a) => a.format === 'docx')!.bytes);
    expect(sisterDocx.stylesXml).toContain('SHREE-DEV7-0708');
    expect(sisterDocx.stylesXml).not.toContain('SHREE-DEV7-0714');
  }, 30_000);

  it('Shree-Lipi 4-6 uses its own separate table (SHREE-DEV-0708) and produces distinct encoded bytes from Shree-Lipi 7', async () => {
    const v7Book = await generateCorpusBook({
      language: 'mr',
      size: 'small',
      seed: 42,
      producer: 'reference',
      traps: ['legacy-font-encoding'],
      legacyFont: { fontFamily: 'shreelipi', version: '7', language: 'mr' },
      formats: ['docx', 'txt'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });

    const v46Book = await generateCorpusBook({
      language: 'mr',
      size: 'small',
      seed: 42,
      producer: 'reference',
      traps: ['legacy-font-encoding'],
      legacyFont: { fontFamily: 'shreelipi', version: '4-6', language: 'mr' },
      formats: ['docx', 'rtf', 'txt'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });

    expect(v46Book.manifest.legacyFontEncoding).toMatchObject({
      fontFamily: 'shreelipi',
      version: '4-6',
      language: 'mr',
      fontName: 'SHREE-DEV-0708',
      tableId: 'shreelipi-4-6-devanagari',
      verificationStatus: 'unverified',
    });

    const v7Txt = Buffer.from(v7Book.artifacts.find((a) => a.format === 'txt')!.bytes).toString('utf8');
    const v46Txt = Buffer.from(v46Book.artifacts.find((a) => a.format === 'txt')!.bytes).toString('utf8');
    expect(v46Txt).not.toMatch(/[\u0900-\u097F]/);
    // Separate tables must NOT produce identical encoded text
    expect(v46Txt).not.toBe(v7Txt);

    const v46Docx = await getDocxXml(v46Book.artifacts.find((a) => a.format === 'docx')!.bytes);
    expect(v46Docx.stylesXml).toContain('SHREE-DEV-0708');
    expect(v46Docx.documentXml).not.toMatch(/[\u0900-\u097F]/);

    const v46Rtf = Buffer.from(v46Book.artifacts.find((a) => a.format === 'rtf')!.bytes).toString('utf8');
    expect(v46Rtf).toContain('SHREE-DEV-0708');
    expect(v46Rtf).not.toMatch(/[\u0900-\u097F]/);
  }, 30_000);

  it('legacy-font-encoding combines cleanly with pages-observed without violating its strict 4-style DOCX invariant', async () => {
    const book = await generateCorpusBook({
      language: 'mr',
      size: 'small',
      seed: 42,
      producer: 'pages-observed',
      traps: ['legacy-font-encoding'],
      legacyFont: { fontFamily: 'shreelipi', version: '7', language: 'mr', fontName: 'SHREE-DEV7-0714' },
      formats: ['docx'],
      features: { includeEmbeddedPlates: false, includeFootnotes: false },
      plates: [],
    });

    const { stylesXml, documentXml } = await getDocxXml(
      book.artifacts.find((a) => a.format === 'docx')!.bytes
    );

    const paraStyleNames = Array.from(
      stylesXml.matchAll(/<w:style w:type="paragraph"[^>]*>[\s\S]*?<w:name w:val="([^"]+)"\/>/g),
      (m) => m[1]
    );
    expect(paraStyleNames.sort()).toEqual(['Body', 'Default', 'Heading', 'TOC 1']);
    expect(stylesXml).not.toMatch(/heading\s*[1-9]/i);
    expect(stylesXml).toContain('SHREE-DEV7-0714');
    expect(documentXml).not.toMatch(/[\u0900-\u097F]/);
  });
});
