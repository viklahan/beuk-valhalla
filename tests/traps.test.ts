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

  it('exposes all documented trap IDs', () => {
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
      ])
    );
  });
});
