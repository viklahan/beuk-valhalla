import { describe, expect, it } from 'vitest';
import {
  compareFingerprints,
  extractDocxFingerprint,
  extractOdtFingerprint,
  extractRtfFingerprint,
} from '../src/engine/calibrationFingerprint';
import { generateCorpusBook } from '../src/engine/corpusGenerator';

describe('Calibration structural fingerprinter', () => {
  it('extracts DOCX fingerprints accurately and detects diffs between pages-observed and word-win', async () => {
    const pagesBook = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'pages-observed',
      formats: ['docx'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });
    const wordBook = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'word-win',
      formats: ['docx'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });

    const pagesFp = await extractDocxFingerprint(
      pagesBook.artifacts.find((a) => a.format === 'docx')!.bytes
    );
    const wordFp = await extractDocxFingerprint(
      wordBook.artifacts.find((a) => a.format === 'docx')!.bytes
    );

    expect(pagesFp.hasAppXml).toBe(false);
    expect(pagesFp.tocForm).toBe('typed');
    expect(pagesFp.pageBreakForms).toContain('empty-br-page');
    expect(pagesFp.styles.find((s) => s.styleId === 'Heading')?.outlineLvl).toBe(0);

    expect(wordFp.hasAppXml).toBe(true);
    expect(wordFp.appXmlApplication).toBe('Microsoft Office Word');
    expect(wordFp.tocForm).toBe('field');
    expect(wordFp.pageBreakForms).toContain('style-pageBreakBefore');
    expect(wordFp.pageBreakForms).toContain('sectPr-break');

    expect(compareFingerprints(pagesFp, pagesFp)).toEqual([]);
    const diffs = compareFingerprints(pagesFp, wordFp);
    expect(diffs.length).toBeGreaterThan(3);
    expect(diffs.some((d) => d.includes('docProps/app.xml'))).toBe(true);
    expect(diffs.some((d) => d.includes('TOC form'))).toBe(true);
  });

  it('extracts ODT and RTF fingerprints cleanly', async () => {
    const loBook = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'libreoffice',
      formats: ['odt'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });
    const odtFp = await extractOdtFingerprint(
      loBook.artifacts.find((a) => a.format === 'odt')!.bytes
    );
    expect(odtFp.headingOutlineLevels).toContain(1);
    expect(odtFp.metaGenerator).toContain('LibreOffice');
    expect(compareFingerprints(odtFp, odtFp)).toEqual([]);

    const scrivBook = await generateCorpusBook({
      language: 'en',
      size: 'small',
      seed: 42,
      producer: 'scrivener-compile',
      formats: ['rtf'],
      features: { includeEmbeddedPlates: false },
      plates: [],
    });
    const rtfText = new TextDecoder().decode(
      scrivBook.artifacts.find((a) => a.format === 'rtf')!.bytes
    );
    const rtfFp = extractRtfFingerprint(rtfText);
    expect(rtfFp.outlineLevels).toContain(0);
    expect(rtfFp.usesPageBreaks).toBe(true);
    expect(compareFingerprints(rtfFp, rtfFp)).toEqual([]);
  });
});
