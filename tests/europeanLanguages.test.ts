import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import {
  ALL_EUROPEAN_LANGUAGES,
  NEW_EUROPEAN_LANGUAGE_CODES,
} from '../src/engine/europeanLanguagePacks';
import { emitFullDocxBlob } from '../src/engine/emitters/docxEmitter';
import { emitFullEpubBlob } from '../src/engine/emitters/epubEmitter';
import { emitFullHtml } from '../src/engine/emitters/htmlEmitter';
import { emitFullMarkdown } from '../src/engine/emitters/markdownEmitter';
import { emitFullOdtBlob } from '../src/engine/emitters/odtEmitter';
import { emitFullRtf } from '../src/engine/emitters/rtfEmitter';
import { emitFullText } from '../src/engine/emitters/textEmitter';
import { runEReaderPreflight } from '../src/engine/ereaderProfiles';
import { buildManuscript, DEFAULT_CONFIG } from '../src/engine/manuscriptBuilder';
import { computeFleschKincaid } from '../src/engine/readability';
import { getScholarlyLabels } from '../src/engine/scholarlyData';
import { getVolumeInfo, SERIES_TITLE_BY_LANG } from '../src/engine/seriesData';
import {
  EUROPEAN_LANGUAGE_CODES,
  validateNewLanguagePacks,
} from '../src/utils/languageValidator';
import { createTestPlates } from './helpers/fixtureDoc';

describe('European Language Pack (27 European languages, 20 newly added)', () => {
  it('registers all 27 European languages including the 20 new language packs', () => {
    expect(NEW_EUROPEAN_LANGUAGE_CODES.length).toBe(20);
    expect(ALL_EUROPEAN_LANGUAGES.length).toBe(27);
    expect(EUROPEAN_LANGUAGE_CODES).toEqual(ALL_EUROPEAN_LANGUAGES);

    const validation = validateNewLanguagePacks(ALL_EUROPEAN_LANGUAGES);
    expect(validation.ok).toBe(true);
    expect(validation.issues).toEqual([]);
  });

  it.each(ALL_EUROPEAN_LANGUAGES)(
    'provides localized trilogy metadata and scholarly labels for "%s"',
    (lang) => {
      expect(SERIES_TITLE_BY_LANG[lang].trim().length).toBeGreaterThan(2);

      for (const volNum of [1, 2, 3] as const) {
        const vol = getVolumeInfo(volNum);
        expect(vol.localizedTitle[lang].trim().length).toBeGreaterThan(2);
        expect(vol.localizedSubtitle[lang].trim().length).toBeGreaterThan(4);
        expect(vol.localizedVolumeTag[lang].trim().length).toBeGreaterThan(2);
      }

      const scholarly = getScholarlyLabels(lang);
      expect(scholarly.equationWord.trim().length).toBeGreaterThan(1);
      expect(scholarly.bibliographyTitle.trim().length).toBeGreaterThan(3);
      expect(scholarly.indexTitle.trim().length).toBeGreaterThan(3);
    }
  );

  it.each([
    { lang: 'it' as const, expectedScale: 'Gulpease (IT)' },
    { lang: 'nl' as const, expectedScale: 'Douma (NL)' },
    { lang: 'pl' as const, expectedScale: 'Pisarek (PL)' },
    { lang: 'sv' as const, expectedScale: 'LIX (SV)' },
    { lang: 'fi' as const, expectedScale: 'Wiio (FI)' },
    { lang: 'uk' as const, expectedScale: 'Flesch (UK)' },
    { lang: 'bg' as const, expectedScale: 'Flesch (BG)' },
    { lang: 'cs' as const, expectedScale: 'European Index (CS)' },
    { lang: 'ga' as const, expectedScale: 'European Index (GA)' },
  ])(
    'computes valid readability metrics and scale label for "$lang"',
    ({ lang, expectedScale }) => {
      const plates = createTestPlates();
      const doc = buildManuscript(
        {
          ...DEFAULT_CONFIG,
          language: lang,
          targetWordCount: 50000,
          includeScholarlyApparatus: false,
        },
        plates
      );
      const metrics = computeFleschKincaid(doc.sections.slice(0, 3), lang);
      expect(metrics.scaleLabel).toBe(expectedScale);
      expect(metrics.wordsAnalyzed).toBeGreaterThan(200);
      expect(metrics.sentencesAnalyzed).toBeGreaterThan(10);
      expect(metrics.avgSyllablesPerWord).toBeGreaterThan(1.1);
      expect(metrics.readingEase).toBeGreaterThan(0);
    }
  );

  it.each(['it', 'pl', 'sv', 'uk', 'hu', 'ga'] as const)(
    'emits all 7 publishing formats cleanly and passes Kindle Previewer check for "%s"',
    async (lang) => {
      const plates = createTestPlates();
      const doc = buildManuscript(
        {
          ...DEFAULT_CONFIG,
          language: lang,
          targetWordCount: 50000,
          includeScholarlyApparatus: true,
        },
        plates
      );
      // Trim to 3 sections for fast 7-emitter smoke test while exercising front matter + chapters
      const compactDoc = { ...doc, sections: doc.sections.slice(0, 3) };

      const rtf = emitFullRtf(compactDoc);
      expect(rtf.startsWith('{\\rtf1')).toBe(true);

      const html = emitFullHtml(compactDoc);
      expect(html).toContain(`lang="${compactDoc.metadata.language}"`);

      const md = emitFullMarkdown(compactDoc);
      expect(md.length).toBeGreaterThan(500);

      const txt = emitFullText(compactDoc);
      expect(txt.length).toBeGreaterThan(500);

      const docxBytes = await emitFullDocxBlob(compactDoc);
      const docxZip = await JSZip.loadAsync(docxBytes);
      expect(docxZip.file('word/document.xml')).not.toBeNull();

      const odtBytes = await emitFullOdtBlob(compactDoc);
      const odtZip = await JSZip.loadAsync(odtBytes);
      expect(odtZip.file('content.xml')).not.toBeNull();

      const epubBytes = await emitFullEpubBlob(compactDoc);
      const epubZip = await JSZip.loadAsync(epubBytes);
      expect(epubZip.file('OEBPS/content.opf')).not.toBeNull();

      const report = runEReaderPreflight('kindle', compactDoc);
      expect(report.toolName).toBe('Kindle Previewer');
      expect(report.checks.length).toBeGreaterThan(4);
    }
  );
});
