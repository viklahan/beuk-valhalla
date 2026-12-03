import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { emitFullDocxBlob } from '../src/engine/emitters/docxEmitter';
import { emitFullEpubBlob } from '../src/engine/emitters/epubEmitter';
import { emitFullHtml } from '../src/engine/emitters/htmlEmitter';
import { emitFullMarkdown } from '../src/engine/emitters/markdownEmitter';
import { emitFullOdtBlob } from '../src/engine/emitters/odtEmitter';
import { emitFullRtf, encodeRtfText } from '../src/engine/emitters/rtfEmitter';
import { emitFullText } from '../src/engine/emitters/textEmitter';
import { getLanguagePack, LANGUAGE_OPTIONS } from '../src/engine/languagePacks';
import { buildManuscript, DEFAULT_CONFIG } from '../src/engine/manuscriptBuilder';
import { computeFleschKincaid } from '../src/engine/readability';
import { ALL_MANUSCRIPT_LANGUAGES, type ManuscriptLanguage } from '../src/types/manuscript';
import { createFixtureDocument, createTestPlates } from './helpers/fixtureDoc';

import { getVolumeInfo } from '../src/engine/seriesData';

const ENGLISH_PACK = getLanguagePack('en');
const ENGLISH_TOP_KEYS = Object.keys(ENGLISH_PACK).sort();
const ENGLISH_META_KEYS = Object.keys(ENGLISH_PACK.metadata).sort();
const ENGLISH_REPORT_KEYS = Object.keys(ENGLISH_PACK.reportLabels).sort();
const ENGLISH_TABLE_KEYS = Object.keys(ENGLISH_PACK.tableCopy).sort();
const ENGLISH_LIST_KEYS = Object.keys(ENGLISH_PACK.listCopy).sort();
const ENGLISH_FN_KEYS = Object.keys(ENGLISH_PACK.footnoteTemplates).sort();

describe('Language pack completeness across all ManuscriptLanguage values', () => {
  it('registers every ManuscriptLanguage in LANGUAGE_OPTIONS with required metadata', () => {
    expect(ALL_MANUSCRIPT_LANGUAGES.length).toBe(58);
    const optionCodes = new Set(LANGUAGE_OPTIONS.map((o) => o.code));

    for (const lang of ALL_MANUSCRIPT_LANGUAGES) {
      expect(optionCodes.has(lang)).toBe(true);
      const opt = LANGUAGE_OPTIONS.find((o) => o.code === lang)!;
      expect(opt.bcp47.length).toBeGreaterThan(0);
      expect(opt.nativeLabel.length).toBeGreaterThan(0);
      expect(['ltr', 'rtl']).toContain(opt.direction);
      expect(opt.ttsStyleHint.length).toBeGreaterThan(10);
      expect(typeof opt.disableDropCapFloat).toBe('boolean');
      expect(['space', 'cjk', 'thai']).toContain(opt.wordBreakMode);
    }
  });

  it.each(ALL_MANUSCRIPT_LANGUAGES)(
    'pack "%s" provides every LanguageStrings field present in the English pack',
    (lang: ManuscriptLanguage) => {
      const pack = getLanguagePack(lang);

      expect(Object.keys(pack).sort()).toEqual(ENGLISH_TOP_KEYS);
      expect(Object.keys(pack.metadata).sort()).toEqual(ENGLISH_META_KEYS);
      expect(Object.keys(pack.reportLabels).sort()).toEqual(ENGLISH_REPORT_KEYS);
      expect(Object.keys(pack.tableCopy).sort()).toEqual(ENGLISH_TABLE_KEYS);
      expect(Object.keys(pack.listCopy).sort()).toEqual(ENGLISH_LIST_KEYS);
      expect(Object.keys(pack.footnoteTemplates).sort()).toEqual(ENGLISH_FN_KEYS);
      if (lang !== 'en') {
        expect(Object.keys(pack.plateCaptions).sort()).toEqual([
          'plate-01',
          'plate-02',
          'plate-03',
          'plate-04',
          'plate-05',
        ]);
      }

      expect(pack.metadata.languageCode).toBe(lang);
      expect(pack.metadata.title.trim().length).toBeGreaterThan(0);
      expect(pack.chapters).toHaveLength(12);
      expect(pack.coreBeats.length).toBeGreaterThanOrEqual(4);
      expect(pack.expansionParagraphs.length).toBeGreaterThanOrEqual(4);
      expect(pack.sceneSubheadings.length).toBeGreaterThanOrEqual(4);
    }
  );
});

describe('Full builder + all 7 emitters smoke test for every ManuscriptLanguage', () => {
  const plates = createTestPlates();
  const vol1 = getVolumeInfo(1);

  it.each(ALL_MANUSCRIPT_LANGUAGES)(
    'builds non-empty manuscript and runs all 7 emitters for "%s"',
    async (lang: ManuscriptLanguage) => {
      const pack = getLanguagePack(lang);
      const fullDoc = buildManuscript(
        {
          ...DEFAULT_CONFIG,
          language: lang,
          targetWordCount: 50000,
          footnoteMode: 'standard',
        },
        plates
      );

      expect(fullDoc.sections.length).toBeGreaterThanOrEqual(15);
      expect(fullDoc.stats.totalWords).toBeGreaterThan(10000);
      expect(fullDoc.metadata.title).toBe(vol1.localizedTitle[lang] || pack.metadata.title);

      const readability = computeFleschKincaid(fullDoc.sections.slice(0, 3), lang);
      expect(readability.wordsAnalyzed).toBeGreaterThan(0);

      // Compact representative slice keeps all 7 emitters + ZIP checks fast across all 38 languages
      const doc = createFixtureDocument(lang, true);
      const expectedTitle = doc.metadata.title;

      const rtf = emitFullRtf(doc);
      expect(rtf).toContain(encodeRtfText(expectedTitle));

      const html = emitFullHtml(doc);
      expect(html).toContain(expectedTitle);

      const md = emitFullMarkdown(doc);
      expect(md).toContain(expectedTitle);

      const txt = emitFullText(doc);
      expect(txt).toContain(expectedTitle.toUpperCase());

      const docxBytes = await emitFullDocxBlob(doc);
      const docxZip = await JSZip.loadAsync(docxBytes);
      const docxXml = await docxZip.file('word/document.xml')!.async('string');
      expect(docxXml).toContain(expectedTitle);

      const odtBytes = await emitFullOdtBlob(doc);
      const odtZip = await JSZip.loadAsync(odtBytes);
      const odtXml = await odtZip.file('content.xml')!.async('string');
      expect(odtXml).toContain(expectedTitle);

      const epubBytes = await emitFullEpubBlob(doc);
      const epubZip = await JSZip.loadAsync(epubBytes);
      const epubOpf = await epubZip.file('OEBPS/content.opf')!.async('string');
      expect(epubOpf).toContain(expectedTitle);
    }
  );
});
